# EcoAção

## Tecnologias

- React Native e Expo
- TypeScript
- React Navigation
- Supabase

## Estrutura

```text
src/
	app/          Inicialização e carregamento da sessão
	routes/       Navegador raiz, composição das abas, nomes, tipos e links
	components/   Componentes reutilizáveis agrupados por área
	context/      Preferências e configurações compartilhadas
	data/         Categorias e dados demonstrativos
	hooks/        Estado, regras de tela e operações de dados
	lib/          Supabase, datas e integrações externas
	screens/      Telas agrupadas por área: cadastro, início, mapa, alertas e perfil
	types/        Tipos compartilhados de navegação e domínio
supabase/       Esquema e scripts do banco
```

### Fluxo de responsabilidades

- `App.tsx` encaminha para `src/app/AppRoot.tsx`, que prepara as preferências e a sessão.
- `src/routes/AppNavigator.tsx` configura o navegador raiz e o tema; `TabRoutes.tsx` compõe a navegação por abas e aplica as regras de autenticação.
- Cada tela declara sua rota e suas opções em um arquivo `*Route.tsx` na própria pasta de `screens/`.
- `routeNames.ts`, `types.ts` e `linking.ts` mantêm, respectivamente, os nomes, os parâmetros tipados e os caminhos das rotas em um só lugar.
- `screens/` compõe a interface a partir de componentes; estado e operações ficam nos hooks correspondentes em `hooks/`.
- `components/` contém blocos visuais reutilizáveis. Estilos simples ficam próximos ao componente que os utiliza; os estilos dependentes de tema recebem `colors` por props.
- `data/`, `lib/` e `types/` mantêm dados, integrações e contratos compartilhados fora da interface.
- `MapScreen.tsx` é a implementação nativa; `MapScreen.web.tsx` é a alternativa para web, sem dependência do mapa nativo.

O projeto usa React Navigation. As rotas atuais são `Inicio` (`/`), `Mapa` (`/mapa`), `Perfil` (`/perfil`), `Notificações` (`/alertas`) e `Conta` (`/conta`). A navegação por abas mostra `Notificações` para usuários autenticados e `Conta` para visitantes.

## Executar

Use Node.js 24.3.0 ou mais recente da linha 24 (compatível com o Expo SDK 58).
Instale as dependências e inicie o Expo:

```bash
npm install
npm start
```

### Configurar o Supabase

O cadastro e o login usam o projeto Supabase configurado em `.env.example`. Copie esse arquivo para `.env` ao configurar outra máquina; o `.env` local não é versionado. Para usar outro projeto, substitua `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_ANON_KEY` pela URL e chave publicável em **Project Settings > API**. Nunca use a chave `service_role` no aplicativo.

Para a recuperação de senha enviar um código numérico, configure **Authentication > Email Templates > Reset Password** no Supabase para incluir `{{ .Token }}` no corpo do e-mail. O Supabase gera o OTP aleatório. Configure também o comprimento como 6 e a expiração como 300 segundos (`auth.email.otp_length = 6` e `auth.email.otp_expiry = 300`); a validade no servidor é controlada pelo Supabase Auth. O app aceita somente seis dígitos e também bloqueia o uso após cinco minutos.

Os dados dos usuários ficam hospedados no Supabase e não são exportados pelo GitHub. Em um projeto Supabase novo, execute `supabase/schema.sql` no SQL Editor uma vez para criar tabelas, políticas e funções. Depois, instale as dependências com `npm install` e inicie o app com `npm start`.

Ao cadastrar um evento, informe a data no formato `DD/MM/AAAA`. O evento permanece disponível durante esse dia e deixa de aparecer no início e no mapa após a data terminar.

O criador pode excluir seu evento abrindo os detalhes dele no início e confirmando a exclusão. As inscrições vinculadas também são removidas.

Para abrir diretamente no navegador:

```bash
npm run web
```

### Supabase: notificações e busca de pessoas

Em uma instalação nova, execute `supabase/schema.sql` no SQL Editor do projeto Supabase. Se o banco já estiver configurado, execute `supabase/notifications-and-profile-search.sql` para habilitar a leitura compartilhada de eventos entre usuários autenticados, atualizar notificações, habilitar a busca de perfis e publicar notificações e relações de seguidores no Realtime. Quando alguém se inscreve em um evento, o criador recebe uma notificação; ao abri-la, pode consultar os nomes e códigos de acesso dos participantes daquele evento. Eventos expirados e suas participações são removidos automaticamente pelo Supabase a cada 15 minutos. A busca retorna somente nome, biografia, pontuação, Instagram e foto; e-mails e endereço não são expostos.
