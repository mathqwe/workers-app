import AsyncStorage from '@react-native-async-storage/async-storage';
import { type FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { type Auth, getAuth, initializeAuth, type Persistence } from 'firebase/auth';
import * as FirebaseAuthModule from 'firebase/auth';
import { type Database, getDatabase } from 'firebase/database';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY?.trim() ?? '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() ?? '',
  databaseURL: process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL?.trim().replace(/\/+$/, '') ?? '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID?.trim() ?? '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() ?? '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim() ?? '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID?.trim() ?? '',
};

const configValues = Object.values(firebaseConfig);
export const hasFirebaseEnvironment = configValues.some(Boolean);

function validateFirebaseConfig(): string | null {
  const missingEntries = Object.entries(firebaseConfig)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missingEntries.length > 0) {
    return `Configuração do Firebase incompleta. Campos ausentes: ${missingEntries.join(', ')}.`;
  }

  let databaseUrl: URL;
  try {
    databaseUrl = new URL(firebaseConfig.databaseURL);
  } catch {
    return 'A URL do Realtime Database no arquivo .env é inválida.';
  }

  const validDatabaseHost =
    databaseUrl.hostname.endsWith('.firebaseio.com') ||
    databaseUrl.hostname.endsWith('.firebasedatabase.app');

  if (!validDatabaseHost) {
    return `A URL do Realtime Database parece incorreta: ${databaseUrl.hostname}.`;
  }

  if (!firebaseConfig.authDomain.endsWith('.firebaseapp.com')) {
    return 'O domínio de autenticação do Firebase parece incorreto.';
  }

  return null;
}

export const firebaseConfigError = hasFirebaseEnvironment ? validateFirebaseConfig() : null;
export const isFirebaseConfigured = hasFirebaseEnvironment && firebaseConfigError === null;

export let firebaseApp: FirebaseApp | null = null;
export let auth: Auth | null = null;
export let database: Database | null = null;

if (isFirebaseConfigured) {
  firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

  if (Platform.OS === 'web') {
    auth = getAuth(firebaseApp);
  } else {
    try {
      const getReactNativePersistence = (FirebaseAuthModule as unknown as {
        getReactNativePersistence?: (storage: typeof AsyncStorage) => Persistence;
      }).getReactNativePersistence;

      auth = getReactNativePersistence
        ? initializeAuth(firebaseApp, {
            persistence: getReactNativePersistence(AsyncStorage),
          })
        : getAuth(firebaseApp);
    } catch {
      // Fast Refresh pode tentar inicializar o mesmo Auth mais de uma vez.
      auth = getAuth(firebaseApp);
    }
  }

  database = getDatabase(firebaseApp, firebaseConfig.databaseURL);

  if (__DEV__) {
    console.info('[Workers/Firebase] Configuração carregada', {
      projectId: firebaseConfig.projectId,
      databaseHost: new URL(firebaseConfig.databaseURL).hostname,
      platform: Platform.OS,
    });
  }
} else if (__DEV__ && firebaseConfigError) {
  console.error('[Workers/Firebase] Erro de configuração:', firebaseConfigError);
}

export function requireFirebase() {
  if (firebaseConfigError) {
    throw new Error(firebaseConfigError);
  }

  if (!firebaseApp || !auth || !database) {
    throw new Error(
      'Firebase ainda não configurado. Confira o arquivo .env e reinicie o Expo com o cache limpo.',
    );
  }

  return { app: firebaseApp, auth, database };
}
