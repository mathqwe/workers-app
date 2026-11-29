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

Site estático independente do aplicativo, em português, com mapa interativo de aprendizagem e download direto do currículo em PDF A4. As recomendações usam regras de correspondência e o catálogo de `src/data/tracks.ts`. O currículo é processado na página. O navegador guarda apenas as marcações de progresso entre visitas.

Use Node.js 24 e rode `npm ci` antes de gerar a demonstração.

```bash
npm run preview:demo
```

A prévia abre em `http://127.0.0.1:8080`. Para gerar apenas os arquivos, rode `npm run build:demo`. O resultado fica em `web-build/demo`, com todos os recursos necessários e caminhos relativos ao diretório de publicação.

### GitHub Pages

A branch `gh-pages` contém o build de `web-build/demo` na raiz e o arquivo `.nojekyll`. No GitHub, abra **Settings → Pages**, escolha **Deploy from a branch**, selecione `gh-pages` e `/(root)`, e salve. Confira a URL HTTPS indicada pelo GitHub em uma janela anônima antes de gerar o QR da apresentação.

## Firebase

Copie `.env.example` para `.env` e preencha as variáveis do aplicativo Web criado no Firebase Console.

## Builds

```bash
eas build --platform android --profile preview
eas build --platform ios --profile preview
```

O build iOS em distribuição interna exige Apple Developer e registro dos aparelhos autorizados.
