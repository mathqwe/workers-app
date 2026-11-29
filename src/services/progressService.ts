import { get, ref, remove, set } from 'firebase/database';

import { database, isFirebaseConfigured } from '@/services/firebase';
import type { CertificateEvidence } from '@/types/learning';

export type ProgressRecord = {
  userId: string;
  trackId: string;
  moduleId: string;
  completed: boolean;
};

export type RemoteUserState = {
  selectedTrackId: string | null;
  completedModules: Record<string, boolean>;
  evidences: CertificateEvidence[];
};

function canUseRemote(userId: string) {
  return isFirebaseConfigured && database && !userId.startsWith('local-');
}

export async function loadRemoteUserState(userId: string): Promise<RemoteUserState> {
  if (!canUseRemote(userId) || !database) {
    return { selectedTrackId: null, completedModules: {}, evidences: [] };
  }

  const snapshot = await get(ref(database, `users/${userId}`));
  const data = snapshot.val() as
    | {
        selectedTrackId?: string | null;
        progress?: Record<string, { completed?: boolean }>;
        evidences?: Record<string, Omit<CertificateEvidence, 'fileUri'>>;
      }
    | null;

  const completedModules = Object.fromEntries(
    Object.entries(data?.progress ?? {}).map(([moduleId, item]) => [
      moduleId,
      Boolean(item?.completed),
    ]),
  );

  const evidences = Object.values(data?.evidences ?? {}).map((item) => ({
    ...item,
    status: 'sent' as const,
  }));

  return {
    selectedTrackId: data?.selectedTrackId ?? null,
    completedModules,
    evidences,
  };
}

export async function saveSelectedTrack(userId: string, trackId: string) {
  if (!canUseRemote(userId) || !database) return;
  await set(ref(database, `users/${userId}/selectedTrackId`), trackId);
}

export async function saveProgress(record: ProgressRecord) {
  if (!canUseRemote(record.userId) || !database) return;

  if (!record.completed) {
    await remove(ref(database, `users/${record.userId}/progress/${record.moduleId}`));
    return;
  }

  await set(ref(database, `users/${record.userId}/progress/${record.moduleId}`), {
    trackId: record.trackId,
    moduleId: record.moduleId,
    completed: true,
    updatedAt: new Date().toISOString(),
  });
}

export async function saveEvidence(userId: string, evidence: CertificateEvidence) {
  if (!canUseRemote(userId) || !database) return;

  const remoteEvidence: Omit<CertificateEvidence, 'fileUri'> = {
    id: evidence.id,
    moduleId: evidence.moduleId,
    trackId: evidence.trackId,
    title: evidence.title,
    fileName: evidence.fileName,
    ...(evidence.mimeType ? { mimeType: evidence.mimeType } : {}),
    ...(evidence.size !== undefined ? { size: evidence.size } : {}),
    createdAt: evidence.createdAt,
    status: 'sent',
  };

  await set(ref(database, `users/${userId}/evidences/${evidence.id}`), remoteEvidence);
}
