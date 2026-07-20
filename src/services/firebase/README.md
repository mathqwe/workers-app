# Firebase no Workers

O projeto usa o Firebase JavaScript SDK para:

- Authentication com e-mail e senha;
- Realtime Database para perfil, trilha, progresso e metadados de evidências;
- recuperação de senha por e-mail.

## Configuração local

1. Copie `.env.example` para `.env`.
2. Preencha todas as variáveis `EXPO_PUBLIC_FIREBASE_*`.
3. Confirme que E-mail/senha está ativado no Firebase Authentication.
4. Crie o Realtime Database.
5. Publique regras que permitam cada usuário acessar apenas `/users/{uid}`.
6. Reinicie o Expo com `npx expo start -c`.

## Limitação atual das evidências

No plano gratuito usado pelo projeto, o arquivo selecionado permanece no aparelho. O Realtime Database sincroniza somente os metadados, como nome do arquivo, etapa e data. Upload do arquivo em nuvem fica para uma fase futura.
