# Workers

Aplicativo mobile desenvolvido com React Native, Expo e TypeScript para orientar jovens aprendizes por meio de roadmaps de competências voltados à efetivação.

## Estado atual

- Expo SDK 54
- Rotas organizadas em `src/app`
- Sessão de demonstração local por e-mail fictício quando o Firebase não está configurado
- Persistência local com AsyncStorage
- Seleção real de PDF/imagem para evidências
- Firebase Authentication e Realtime Database quando configurados. Evidências sincronizam apenas metadados.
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

## Demonstração web

Site estático independente do aplicativo, em português, com gerador de roadmaps e currículo imprimível. As recomendações usam regras de correspondência e o catálogo de `src/data/tracks.ts`. O currículo é processado na página. O navegador guarda apenas as marcações de progresso entre visitas.

Use Node.js 24 para gerar e visualizar a demonstração.

```bash
npm run preview:demo
```

A prévia abre em `http://127.0.0.1:8080`. Para gerar apenas os arquivos, rode `npm run build:demo`. O resultado fica em `web-build/demo`, com todos os recursos necessários e caminhos relativos ao diretório de publicação.

### GitHub Pages

O workflow manual **Publicar demonstração Workers** gera e publica somente `web-build/demo`. Depois que o workflow estiver na branch padrão, selecione **Settings → Pages → Source → GitHub Actions** e execute-o em **Actions** a partir da branch autorizada. Confira se o ambiente `github-pages` permite a branch escolhida.

Para publicar antes de integrar a branch de sprint, use **Deploy from a branch** e uma branch de publicação com somente os arquivos gerados na raiz. A publicação consome o mesmo artefato estático. Confirme a URL HTTPS em navegação anônima antes de gerar o QR da apresentação.

## Firebase

Copie `.env.example` para `.env` e preencha as variáveis do aplicativo Web criado no Firebase Console.

## Builds

```bash
eas build --platform android --profile preview
eas build --platform ios --profile preview
```

O build iOS em distribuição interna exige Apple Developer e registro dos aparelhos autorizados.
