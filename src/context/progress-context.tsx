import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  loginUser,
  logoutUser,
  registerUser,
  restoreLocalUser,
  subscribeToAuthUser,
} from '@/services/authService';
import type { PickedEvidence } from '@/services/certificateService';
import { isFirebaseConfigured } from '@/services/firebase';
import {
  loadRemoteUserState,
  saveEvidence,
  saveProgress,
  saveSelectedTrack,
} from '@/services/progressService';
import type { CertificateEvidence, Track, UserProfile } from '@/types/learning';

type LoginPayload = { email: string; password: string };
type RegisterPayload = { name: string; email: string; password: string };
type StoredAppState = {
  selectedTrackId: string | null;
  completedModules: Record<string, boolean>;
  evidences: CertificateEvidence[];
};

type AppContextValue = {
  isReady: boolean;
  user: UserProfile | null;
  selectedTrackId: string | null;
  completedModules: Record<string, boolean>;
  evidences: CertificateEvidence[];
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  setSelectedTrackId: (trackId: string) => void;
  isModuleCompleted: (moduleId: string) => boolean;
  toggleModule: (moduleId: string) => void;
  addEvidence: (
    moduleId: string,
    trackId: string,
    title: string,
    file: PickedEvidence,
  ) => void;
  hasEvidence: (moduleId: string) => boolean;
  getEvidenceByModule: (moduleId: string) => CertificateEvidence | undefined;
  getTrackProgress: (track: Track) => number;
  getCompletedCount: (track: Track) => number;
};

const APP_STATE_KEY = '@workers/app-state';
const AppContext = createContext<AppContextValue | null>(null);

export function ProgressProvider({ children }: PropsWithChildren) {
  const [isReady, setIsReady] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [selectedTrackIdState, setSelectedTrackIdState] = useState<string | null>(null);
  const [completedModules, setCompletedModules] = useState<Record<string, boolean>>({});
  const [evidences, setEvidences] = useState<CertificateEvidence[]>([]);

  async function applyUser(nextUser: UserProfile | null) {
    setUser(nextUser);

    if (!nextUser) {
      setSelectedTrackIdState(null);
      setCompletedModules({});
      setEvidences([]);
      return;
    }

    if (isFirebaseConfigured && !nextUser.id.startsWith('local-')) {
      const remoteState = await loadRemoteUserState(nextUser.id);
      setSelectedTrackIdState(remoteState.selectedTrackId ?? nextUser.selectedTrackId ?? null);
      setCompletedModules(remoteState.completedModules);
      setEvidences(remoteState.evidences);
      return;
    }

    setSelectedTrackIdState(nextUser.selectedTrackId ?? null);
  }

  useEffect(() => {
    let mounted = true;

    async function restoreLocalMode() {
      const [savedUser, savedState] = await Promise.all([
        restoreLocalUser(),
        AsyncStorage.getItem(APP_STATE_KEY),
      ]);

      if (!mounted) return;
      setUser(savedUser);

      if (savedState) {
        try {
          const parsed = JSON.parse(savedState) as StoredAppState;
          setSelectedTrackIdState(parsed.selectedTrackId ?? null);
          setCompletedModules(parsed.completedModules ?? {});
          setEvidences(parsed.evidences ?? []);
        } catch {
          await AsyncStorage.removeItem(APP_STATE_KEY);
        }
      }

      setIsReady(true);
    }

    if (!isFirebaseConfigured) {
      void restoreLocalMode();
      return () => {
        mounted = false;
      };
    }

    const unsubscribe = subscribeToAuthUser(
      (authenticatedUser) => {
        if (!mounted) return;
        void applyUser(authenticatedUser)
          .catch(() => undefined)
          .finally(() => mounted && setIsReady(true));
      },
      () => mounted && setIsReady(true),
    );

    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, []);

  useEffect(() => {
    if (!isReady) return;

    const state: StoredAppState = {
      selectedTrackId: user?.selectedTrackId ?? selectedTrackIdState,
      completedModules,
      evidences,
    };

    void AsyncStorage.setItem(APP_STATE_KEY, JSON.stringify(state));
  }, [completedModules, evidences, isReady, selectedTrackIdState, user?.selectedTrackId]);

  const value = useMemo<AppContextValue>(() => {
    const selectedTrackId = user?.selectedTrackId ?? selectedTrackIdState;

    return {
      isReady,
      user,
      selectedTrackId,
      completedModules,
      evidences,
      login: async (payload) => {
        const authenticatedUser = await loginUser(payload);
        await applyUser(authenticatedUser);
      },
      register: async (payload) => {
        const authenticatedUser = await registerUser(payload);
        setCompletedModules({});
        setEvidences([]);
        await applyUser(authenticatedUser);
      },
      logout: async () => {
        await logoutUser();
        await AsyncStorage.removeItem(APP_STATE_KEY);
        await applyUser(null);
      },
      setSelectedTrackId: (trackId) => {
        setSelectedTrackIdState(trackId);
        setUser((current) => (current ? { ...current, selectedTrackId: trackId } : current));
        if (user) void saveSelectedTrack(user.id, trackId).catch(() => undefined);
      },
      isModuleCompleted: (moduleId) => Boolean(completedModules[moduleId]),
      toggleModule: (moduleId) => {
        setCompletedModules((current) => {
          const completed = !current[moduleId];

          if (user && selectedTrackId) {
            void saveProgress({
              userId: user.id,
              trackId: selectedTrackId,
              moduleId,
              completed,
            }).catch(() => undefined);
          }

          const updated = { ...current };
          if (completed) updated[moduleId] = true;
          else delete updated[moduleId];
          return updated;
        });
      },
      addEvidence: (moduleId, trackId, title, file) => {
        const evidence: CertificateEvidence = {
          id: `evidence-${moduleId}`,
          moduleId,
          trackId,
          title,
          fileName: file.fileName,
          fileUri: file.fileUri,
          mimeType: file.mimeType,
          size: file.size,
          createdAt: new Date().toISOString(),
          status: user && !user.id.startsWith('local-') ? 'sent' : 'local',
        };

        setEvidences((current) => [
          ...current.filter((item) => item.moduleId !== moduleId),
          evidence,
        ]);

        if (user) void saveEvidence(user.id, evidence).catch(() => undefined);
      },
      hasEvidence: (moduleId) => evidences.some((item) => item.moduleId === moduleId),
      getEvidenceByModule: (moduleId) =>
        evidences.find((item) => item.moduleId === moduleId),
      getTrackProgress: (track) =>
        track.modules.length === 0
          ? 0
          : Math.round(
              (track.modules.filter((module) => completedModules[module.id]).length /
                track.modules.length) *
                100,
            ),
      getCompletedCount: (track) =>
        track.modules.filter((module) => completedModules[module.id]).length,
    };
  }, [completedModules, evidences, isReady, selectedTrackIdState, user]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useProgress() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useProgress precisa ser usado dentro de ProgressProvider.');
  return context;
}
