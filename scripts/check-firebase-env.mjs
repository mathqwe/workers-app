import fs from 'node:fs';
import path from 'node:path';

const envPath = path.resolve(process.cwd(), '.env');

if (!fs.existsSync(envPath)) {
  console.error('ERRO: arquivo .env não encontrado na raiz do projeto.');
  process.exit(1);
}

const env = Object.fromEntries(
  fs
    .readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => {
      const separator = line.indexOf('=');
      return separator === -1
        ? [line, '']
        : [line.slice(0, separator), line.slice(separator + 1).trim()];
    }),
);

const required = [
  'EXPO_PUBLIC_FIREBASE_API_KEY',
  'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN',
  'EXPO_PUBLIC_FIREBASE_PROJECT_ID',
  'EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET',
  'EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  'EXPO_PUBLIC_FIREBASE_APP_ID',
  'EXPO_PUBLIC_FIREBASE_DATABASE_URL',
];

const missing = required.filter((key) => !env[key]);
if (missing.length > 0) {
  console.error(`ERRO: variáveis ausentes no .env: ${missing.join(', ')}`);
  process.exit(1);
}

let databaseUrl;
try {
  databaseUrl = new URL(env.EXPO_PUBLIC_FIREBASE_DATABASE_URL);
} catch {
  console.error('ERRO: EXPO_PUBLIC_FIREBASE_DATABASE_URL não é uma URL válida.');
  process.exit(1);
}

const validDatabaseHost =
  databaseUrl.hostname.endsWith('.firebaseio.com') ||
  databaseUrl.hostname.endsWith('.firebasedatabase.app');

if (!validDatabaseHost) {
  console.error(`ERRO: host do Realtime Database inválido: ${databaseUrl.hostname}`);
  process.exit(1);
}

if (!env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN.endsWith('.firebaseapp.com')) {
  console.error('ERRO: EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN parece inválido.');
  process.exit(1);
}

console.log('Firebase .env: OK');
console.log(`Projeto: ${env.EXPO_PUBLIC_FIREBASE_PROJECT_ID}`);
console.log(`Auth domain: ${env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN}`);
console.log(`Realtime Database: ${databaseUrl.origin}`);
