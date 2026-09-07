# EcoAção

Aplicativo Expo para conectar pessoas a eventos de descarte, reflorestamento e educacao ambiental.

## Executar no Expo Go

```bash
npm install
npx expo start --lan
```

Escaneie o QR Code exibido pelo Expo CLI com o Expo Go. O celular e o computador precisam estar na mesma rede Wi-Fi. Para testar no navegador, use `npm run web`.

## Configurar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. No SQL Editor, execute o arquivo `supabase/schema.sql`.
3. Copie `.env.example` para `.env.local` e preencha `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_ANON_KEY` com os valores de Project URL e anon key em Project Settings > API.
4. Reinicie o Expo depois de alterar as variaveis: `npx expo start -c`.

Para liberar o acesso imediatamente depois do cadastro, abra Authentication > Providers > Email no Supabase e desative **Confirm email**. Essa opcao e obrigatoria: o aplicativo nao consegue liberar uma conta que o servidor ainda exige confirmar.

O app usa o Supabase Auth para contas e sessoes persistentes. Perfis, eventos e participacoes possuem tabelas e politicas RLS. O cadastro busca rua, bairro e cidade pelo CEP usando o ViaCEP e envia esses dados para o perfil. O check-in e salvo em `participations` e removido automaticamente a cada 15 minutos depois de `event_end_at`. Eventos exigem foto, descricao, CEP, local e duracao; a imagem fica no bucket `event-images` e o criador pode excluir o proprio evento. Execute `supabase/schema.sql` no SQL Editor para aplicar o schema e use `supabase/reset-events.sql` uma vez para limpar eventos antigos durante os testes. Nunca use a `service_role` key no aplicativo.

O sistema social usa `follows` e `notifications`: a aba Alertas mostra novos seguidores e eventos publicados. Execute novamente `supabase/schema.sql` para criar essas tabelas, politicas e triggers.

## Fluxos do prototipo

- **Inicio:** pesquisa, filtros por categoria, eventos, quiz e videos recomendados.
- **Mapa:** marcadores de eventos, pontos de descarte e viveiros; o botao de cadastro adiciona um evento local ao mapa.
- **Perfil:** bio editavel, pontos, horas complementares, historico e envio de foto como comprovante.

Os dados atuais sao mockados em `src/data/mockData.ts`. Para producao, substitua essa camada por uma API e adicione autenticacao, moderacao de eventos e validacao das horas pela instituicao de ensino.
