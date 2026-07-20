# Workers

Aplicativo mobile desenvolvido com React Native, Expo e TypeScript para orientar jovens aprendizes por meio de roadmaps de competências voltados à efetivação.

## Estado atual

- Expo SDK 54
- Rotas organizadas em `src/app`
- Login/cadastro em modo local enquanto o Firebase não estiver configurado
- Persistência local com AsyncStorage
- Seleção real de PDF/imagem para evidências
- Estrutura preparada para Firebase Authentication, Realtime Database e Storage
- Perfis EAS preparados para APK Android e builds iOS

## Executar

```bash
npm install
npx expo start -c
```

## Verificações

```bash
npm run typecheck
npm run lint
npx expo-doctor
```

## Firebase

Copie `.env.example` para `.env` e preencha as variáveis do aplicativo Web criado no Firebase Console.

## Builds

```bash
eas build --platform android --profile preview
eas build --platform ios --profile preview
```

O build iOS em distribuição interna exige Apple Developer e registro dos aparelhos autorizados.
