import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useRef, useState } from 'react';

import { getModuleById } from '@/data/tracks';
import { loginUser, logoutUser, registerUser, restoreLocalUser, subscribeToAuthUser } from '@/services/authService';
import type { PickedEvidence } from '@/services/certificateService';
import { isFirebaseConfigured } from '@/services/firebase';
import { loadRemoteUserState, saveEvidence, saveProgress, saveSelectedTrack } from '@/services/progressService';
import type { CertificateEvidence, Track, UserProfile } from '@/types/learning';

type LoginPayload = { email: string; password: string };
type RegisterPayload = LoginPayload & { name: string };
type PendingModule = { trackId: string; moduleId: string; completed: boolean };
type StoredAppState = {
  selectedTrackId: string | null;
  completedModules: Record<string, boolean>;
  evidences: CertificateEvidence[];
  pendingTrack?: { id: string };
  pendingModules?: Record<string, PendingModule>;
};
type Session = { user: UserProfile; progress: StoredAppState };
type AppContextValue = StoredAppState & {
  isReady: boolean;
  user: UserProfile | null;
  notice: string;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  setSelectedTrackId: (trackId: string) => void;
  isModuleCompleted: (moduleId: string) => boolean;
  toggleModule: (moduleId: string) => void;
  addEvidence: (moduleId: string, trackId: string, title: string, file: PickedEvidence) => void;
  hasEvidence: (moduleId: string) => boolean;
  getEvidenceByModule: (moduleId: string) => CertificateEvidence | undefined;
  getTrackProgress: (track: Track) => number;
  getCompletedCount: (track: Track) => number;
};

const LEGACY_STATE_KEY = '@workers/app-state';
const EMPTY_STATE: StoredAppState = { selectedTrackId: null, completedModules: {}, evidences: [] };
const AppContext = createContext<AppContextValue | null>(null);

function keyFor(userId: string) {
  return LEGACY_STATE_KEY + ':' + userId;
}

function isRemote(user: UserProfile) {
  return isFirebaseConfigured && !user.id.startsWith('local-');
}

async function loadStoredState(user: UserProfile, allowLegacy: boolean): Promise<StoredAppState> {
  const key = keyFor(user.id);
  const stored = await AsyncStorage.getItem(key);
  const legacy = !stored && allowLegacy ? await AsyncStorage.getItem(LEGACY_STATE_KEY) : null;
  const raw = stored ?? legacy;
  if (!raw) return EMPTY_STATE;

  let parsed: StoredAppState;
  try {
    parsed = { ...EMPTY_STATE, ...JSON.parse(raw) };
  } catch {
    return EMPTY_STATE;
  }

  if (legacy) {
    await AsyncStorage.setItem(key, JSON.stringify(parsed));
    await AsyncStorage.removeItem(LEGACY_STATE_KEY);
  }
  return parsed;
}

export function ProgressProvider({ children }: PropsWithChildren) {
  const [isReady, setIsReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [notice, setNotice] = useState('');
  const current = useRef<Session | null>(null);
  const revision = useRef(0);
  const authenticating = useRef(false);
  const diskWrites = useRef(Promise.resolve());

  const publish = useCallback((next: Session | null) => {
    current.current = next;
    setSession(next);
  }, []);

  const updateProgress = useCallback((userId: string, change: (progress: StoredAppState) => StoredAppState) => {
    const active = current.current;
    if (!active || active.user.id !== userId) return;

    const progress = change(active.progress);
    if (progress === active.progress) return;
    publish({ user: active.user, progress });
    diskWrites.current = diskWrites.current
      .then(() => AsyncStorage.setItem(keyFor(userId), JSON.stringify(progress)))
      .catch(() => {
        if (current.current?.user.id === userId) {
          setNotice('Não foi possível salvar a última alteração neste dispositivo.');
        }
      });
  }, [publish]);

  const syncChanges = useCallback((active: Session, changes: Partial<StoredAppState>) => {
    const { user } = active;
    if (!isRemote(user)) return;
    const version = revision.current;

    async function flush(write: Promise<void>, acknowledge: (progress: StoredAppState) => StoredAppState) {
      try {
        await write;
        if (version === revision.current) updateProgress(user.id, acknowledge);
      } catch {
        if (version === revision.current) {
          setNotice('Sincronização pendente. O app tentará novamente ao entrar.');
        }
      }
    }

    const track = changes.pendingTrack;
    if (track) {
      void flush(saveSelectedTrack(user.id, track.id), (progress) =>
        progress.pendingTrack === track ? { ...progress, pendingTrack: undefined } : progress);
    }

    for (const pending of Object.values(changes.pendingModules ?? {})) {
      void flush(saveProgress({ ...pending, userId: user.id }), (progress) => {
        if (progress.pendingModules?.[pending.moduleId] !== pending) return progress;
        const pendingModules = { ...progress.pendingModules };
        delete pendingModules[pending.moduleId];
        return { ...progress, pendingModules };
      });
    }

    for (const evidence of changes.evidences ?? []) {
      if (evidence.status !== 'local') continue;
      void flush(saveEvidence(user.id, evidence), (progress) =>
        progress.evidences.includes(evidence)
          ? { ...progress, evidences: progress.evidences.map((item) =>
              item === evidence ? { ...item, status: 'sent' } : item) }
          : progress);
    }
  }, [updateProgress]);

  const applyUser = useCallback(async (user: UserProfile | null, allowLegacy = false) => {
    const version = ++revision.current;
    setNotice('');
    if (!user) {
      publish(null);
      setIsReady(true);
      return;
    }

    if (current.current?.user.id !== user.id) publish(null);
    await diskWrites.current;
    let progress = EMPTY_STATE;
    let warning = '';
    try {
      progress = await loadStoredState(user, allowLegacy);
    } catch {
      warning = 'Não foi possível restaurar o progresso deste dispositivo.';
    }

    if (isRemote(user)) {
      try {
        const remote = await loadRemoteUserState(user.id);
        const completedModules = { ...remote.completedModules };
        for (const item of Object.values(progress.pendingModules ?? {})) {
          completedModules[item.moduleId] = item.completed;
        }
        const localEvidence = new Map(progress.evidences.map((item) => [item.id, item]));
        const evidences = new Map<string, CertificateEvidence>(remote.evidences.map((item) => {
          const local = localEvidence.get(item.id);
          return [item.id, { ...item, fileUri: local?.createdAt === item.createdAt ? local.fileUri : undefined }];
        }));
        for (const item of progress.evidences) {
          if (item.status === 'local') evidences.set(item.id, item);
        }
        progress = {
          ...progress,
          selectedTrackId: progress.pendingTrack?.id ?? remote.selectedTrackId ?? user.selectedTrackId ?? null,
          completedModules,
          evidences: Array.from(evidences.values()),
        };
      } catch {
        warning = 'Sem acesso ao progresso na nuvem. Mostrando os dados deste dispositivo.';
      }
    }

    if (version !== revision.current) return;
    const active = { user, progress };
    publish(active);
    setNotice(warning);
    diskWrites.current = diskWrites.current
      .then(() => AsyncStorage.setItem(keyFor(user.id), JSON.stringify(progress)))
      .catch(() => {
        if (version === revision.current) setNotice('Não foi possível atualizar o cache deste dispositivo.');
      });
    setIsReady(true);
    syncChanges(active, progress);
  }, [publish, syncChanges]);

  useEffect(() => {
    let mounted = true;
    const sessionRevision = revision;
    const restore = async () => {
      try {
        const user = await restoreLocalUser();
        if (mounted) await applyUser(user, true);
      } catch {
        if (mounted) {
          setNotice('Não foi possível restaurar a sessão deste dispositivo.');
          setIsReady(true);
        }
      }
    };

    const unsubscribe = isFirebaseConfigured
      ? subscribeToAuthUser(
          (user) => { if (mounted) void applyUser(user); },
          (error) => {
            if (mounted) {
              setNotice(error.message);
              setIsReady(true);
            }
          },
          () => authenticating.current,
        )
      : undefined;
    if (!isFirebaseConfigured) void restore();

    return () => {
      mounted = false;
      sessionRevision.current++;
      unsubscribe?.();
    };
  }, [applyUser]);

  async function authenticate(action: () => Promise<UserProfile>) {
    authenticating.current = true;
    try {
      await applyUser(await action());
    } finally {
      authenticating.current = false;
    }
  }

  const progress = session?.progress ?? EMPTY_STATE;
  const { completedModules, evidences } = progress;
  const getCompletedCount = (track: Track) =>
    track.modules.filter((module) => completedModules[module.id]).length;

  const value: AppContextValue = {
    ...progress,
    isReady,
    notice,
    user: session?.user ?? null,
    login: (payload) => authenticate(() => loginUser(payload)),
    register: (payload) => authenticate(() => registerUser(payload)),
    logout: async () => {
      await diskWrites.current;
      await logoutUser();
      await applyUser(null);
    },
    setSelectedTrackId: (trackId) => {
      const active = current.current;
      if (!active) return;
      const pendingTrack = isRemote(active.user) ? { id: trackId } : undefined;
      updateProgress(active.user.id, (state) => ({ ...state, selectedTrackId: trackId, pendingTrack }));
      syncChanges(active, { pendingTrack });
    },
    isModuleCompleted: (moduleId) => Boolean(completedModules[moduleId]),
    toggleModule: (moduleId) => {
      const active = current.current;
      const result = getModuleById(moduleId);
      if (!active || !result) return;

      const completed = !active.progress.completedModules[moduleId];
      const pending = { trackId: result.track.id, moduleId, completed };
      const pendingModules = isRemote(active.user) ? { [moduleId]: pending } : undefined;
      updateProgress(active.user.id, (state) => ({
        ...state,
        completedModules: { ...state.completedModules, [moduleId]: completed },
        pendingModules: { ...state.pendingModules, ...pendingModules },
      }));
      syncChanges(active, { pendingModules });
    },
    addEvidence: (moduleId, trackId, title, file) => {
      const active = current.current;
      if (!active) return;
      const evidence: CertificateEvidence = {
        id: 'evidence-' + moduleId,
        moduleId,
        trackId,
        title,
        ...file,
        createdAt: new Date().toISOString(),
        status: 'local',
      };
      updateProgress(active.user.id, (state) => ({
        ...state,
        evidences: [...state.evidences.filter((item) => item.moduleId !== moduleId), evidence],
      }));
      syncChanges(active, { evidences: [evidence] });
    },
    hasEvidence: (moduleId) => evidences.some((item) => item.moduleId === moduleId),
    getEvidenceByModule: (moduleId) => evidences.find((item) => item.moduleId === moduleId),
    getTrackProgress: (track) =>
      track.modules.length ? Math.round(getCompletedCount(track) / track.modules.length * 100) : 0,
    getCompletedCount,
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useProgress() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useProgress precisa ser usado dentro de ProgressProvider.');
  return context;
}
