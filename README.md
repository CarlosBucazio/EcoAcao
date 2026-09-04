# EcoAcao

Aplicativo Expo para conectar pessoas a eventos de descarte, reflorestamento e educacao ambiental.

## Executar no Expo Go

```bash
npm install
npx expo start --lan
```

Escaneie o QR Code exibido pelo Expo CLI com o Expo Go. O celular e o computador precisam estar na mesma rede Wi-Fi. Para testar no navegador, use `npm run web`.

## Fluxos do prototipo

- **Inicio:** pesquisa, filtros por categoria, eventos, quiz e videos recomendados.
- **Mapa:** marcadores de eventos, pontos de descarte e viveiros; o botao de cadastro adiciona um evento local ao mapa.
- **Perfil:** bio editavel, pontos, horas complementares, historico e envio de foto como comprovante.

Os dados atuais sao mockados em `src/data/mockData.ts`. Para producao, substitua essa camada por uma API e adicione autenticacao, moderacao de eventos e validacao das horas pela instituicao de ensino.
