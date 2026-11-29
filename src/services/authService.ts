import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type Unsubscribe,
} from 'firebase/auth';
import { get, ref, set } from 'firebase/database';

import {
  auth,
  database,
  firebaseConfigError,
  hasFirebaseEnvironment,
  isFirebaseConfigured,
} from '@/services/firebase';
import type { UserProfile } from '@/types/learning';

export type AuthCredentials = { email: string; password: string };
export type RegisterCredentials = AuthCredentials & { name: string };

const LOCAL_USER_KEY = '@workers/local-user';
const localNameKey = (email: string) => '@workers/local-name:' + email;

function nameFromEmail(email: string) {
  const value = email.split('@')[0]?.replace(/[._-]/g, ' ').trim();
  if (!value) return 'Aprendiz';

  return value
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function localUser(name: string, email: string): UserProfile {
  return {
    id: `local-${email.toLowerCase()}`,
    name,
    email,
    role: 'apprentice',
  };
}

async function saveLocalUser(user: UserProfile | null) {
  if (user) {
    await AsyncStorage.setItem(LOCAL_USER_KEY, JSON.stringify(user));
  } else {
    await AsyncStorage.removeItem(LOCAL_USER_KEY);
  }
}

export async function restoreLocalUser(): Promise<UserProfile | null> {
  const value = await AsyncStorage.getItem(LOCAL_USER_KEY);
  if (!value) return null;

  try {
    return JSON.parse(value) as UserProfile;
  } catch {
    return null;
  }
}

function getErrorCode(error: unknown) {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }

  return undefined;
}

function firebaseErrorMessage(error: unknown) {
  const code = getErrorCode(error);
  const messages: Record<string, string> = {
    'auth/email-already-in-use':
      'Este e-mail já está cadastrado. Tente entrar ou use “Esqueci minha senha”.',
    'auth/invalid-email': 'Informe um endereço de e-mail válido.',
    'auth/invalid-credential': 'E-mail ou senha incorretos.',
    'auth/user-not-found': 'Conta não encontrada.',
    'auth/wrong-password': 'E-mail ou senha incorretos.',
    'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
    'auth/missing-password': 'Informe a senha.',
    'auth/too-many-requests': 'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
    'auth/network-request-failed': 'Não foi possível conectar ao Firebase. Verifique a internet.',
    'auth/operation-not-allowed':
      'O login por e-mail e senha ainda não está habilitado no Firebase.',
    'auth/configuration-not-found':
      'A configuração de autenticação do Firebase não foi encontrada para este projeto.',
    'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
      'A chave do Firebase configurada no aplicativo é inválida.',
    'auth/invalid-api-key': 'A chave do Firebase configurada no aplicativo é inválida.',
    'auth/app-not-authorized': 'Este aplicativo não está autorizado a usar o Firebase configurado.',
  };

  if (code && messages[code]) return messages[code];

  const message = error instanceof Error ? error.message : '';
  const normalizedMessage = message.toLowerCase();

  if (normalizedMessage.includes('permission_denied') || normalizedMessage.includes('permission denied')) {
    return 'O Firebase recusou o acesso ao banco. Confira as regras do Realtime Database.';
  }

  if (
    normalizedMessage.includes('failed to fetch') ||
    normalizedMessage.includes('network error') ||
    normalizedMessage.includes('network request failed')
  ) {
    return 'Não foi possível acessar o Firebase. Verifique a internet e a URL do banco.';
  }

  if (normalizedMessage.includes('firebaseio.comls')) {
    return 'A URL do Realtime Database está digitada incorretamente no arquivo .env.';
  }

  return code
    ? `O Firebase retornou o erro ${code}. Consulte o terminal para mais detalhes.`
    : message || 'Não foi possível concluir a operação.';
}

function logFirebaseError(context: string, error: unknown) {
  if (__DEV__) console.warn(context, getErrorCode(error) ?? 'Erro do Firebase sem código');
}

function validateEmail(email: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Informe um endereço de e-mail válido.');
}

function assertFirebaseConfiguration() {
  if (firebaseConfigError) throw new Error(firebaseConfigError);
  if (hasFirebaseEnvironment && (!auth || !database)) {
    throw new Error('O Firebase não pôde ser inicializado. Reinicie o Expo com o cache limpo.');
  }
}

async function createOrRepairFirebaseProfile(
  uid: string,
  email: string | null,
  preferredName?: string,
): Promise<UserProfile> {
  if (!database) throw new Error('Realtime Database não inicializado.');

  const profileRef = ref(database, `users/${uid}/profile`);
  const snapshot = await get(profileRef);
  const existingProfile = snapshot.val() as Partial<UserProfile> | null;

  if (existingProfile) {
    return {
      id: uid,
      name: existingProfile.name ?? preferredName ?? nameFromEmail(email ?? ''),
      email: existingProfile.email ?? email ?? '',
      role: existingProfile.role === 'company' ? 'company' : 'apprentice',
      companyId: existingProfile.companyId,
      selectedTrackId: existingProfile.selectedTrackId,
    };
  }

  const repairedProfile: UserProfile = {
    id: uid,
    name: preferredName?.trim() || nameFromEmail(email ?? ''),
    email: email ?? '',
    role: 'apprentice',
  };

  await set(profileRef, {
    ...repairedProfile,
    createdAt: new Date().toISOString(),
    repairedAt: new Date().toISOString(),
  });

  return repairedProfile;
}

export async function loginUser({ email, password }: AuthCredentials): Promise<UserProfile> {
  const cleanEmail = email.trim().toLowerCase();
  validateEmail(cleanEmail);

  assertFirebaseConfiguration();

  if (!isFirebaseConfigured || !auth) {
    const name = await AsyncStorage.getItem(localNameKey(cleanEmail));
    const user = localUser(name ?? nameFromEmail(cleanEmail), cleanEmail);
    await saveLocalUser(user);
    return user;
  }

  if (!password) throw new Error('Informe a senha.');
  let authenticated = false;
  try {
    const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
    authenticated = true;
    return await createOrRepairFirebaseProfile(
      credential.user.uid,
      credential.user.email,
    );
  } catch (error) {
    if (authenticated) await signOut(auth);
    logFirebaseError('Falha no login', error);
    throw new Error(firebaseErrorMessage(error));
  }
}

export async function registerUser({
  name,
  email,
  password,
}: RegisterCredentials): Promise<UserProfile> {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  validateEmail(cleanEmail);
  if (!cleanName) throw new Error('Informe seu nome.');

  assertFirebaseConfiguration();

  if (!isFirebaseConfigured || !auth || !database) {
    const user = localUser(cleanName, cleanEmail);
    await AsyncStorage.setItem(localNameKey(cleanEmail), cleanName);
    await saveLocalUser(user);
    return user;
  }

  if (password.length < 6) throw new Error('Informe uma senha com pelo menos 6 caracteres.');
  let authenticated = false;
  try {
    const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    authenticated = true;
    return await createOrRepairFirebaseProfile(
      credential.user.uid,
      credential.user.email,
      cleanName,
    );
  } catch (error) {
    if (authenticated) await signOut(auth);
    logFirebaseError('Falha no cadastro', error);
    throw new Error(firebaseErrorMessage(error));
  }
}

export async function requestPasswordReset(email: string) {
  const cleanEmail = email.trim().toLowerCase();
  assertFirebaseConfiguration();
  if (!isFirebaseConfigured || !auth) {
    throw new Error('A recuperação de senha fica disponível apenas para contas do Firebase.');
  }
  validateEmail(cleanEmail);

  try {
    await sendPasswordResetEmail(auth, cleanEmail);
  } catch (error) {
    logFirebaseError('Falha na recuperação de senha', error);
    throw new Error(firebaseErrorMessage(error));
  }
}

export async function logoutUser() {
  await saveLocalUser(null);
  if (isFirebaseConfigured && auth) await signOut(auth);
}

export function subscribeToAuthUser(
  onChange: (user: UserProfile | null) => void,
  onError?: (error: Error) => void,
  isSigningIn?: () => boolean,
): Unsubscribe | null {
  assertFirebaseConfiguration();
  if (!isFirebaseConfigured || !auth) return null;

  return onAuthStateChanged(
    auth,
    async (firebaseUser) => {
      if (isSigningIn?.()) return;
      if (!firebaseUser) {
        onChange(null);
        return;
      }

      try {
        const profile = await createOrRepairFirebaseProfile(
          firebaseUser.uid,
          firebaseUser.email,
        );
        if (!isSigningIn?.() && auth?.currentUser === firebaseUser) onChange(profile);
      } catch (error) {
        if (isSigningIn?.() || auth?.currentUser !== firebaseUser) return;
        logFirebaseError('Falha ao restaurar a sessão', error);
        onError?.(new Error(firebaseErrorMessage(error)));
      }
    },
    (error) => {
      logFirebaseError('Falha ao observar a sessão', error);
      onError?.(new Error(firebaseErrorMessage(error)));
    },
  );
}
