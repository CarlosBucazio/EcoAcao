# EcoAção

Aplicativo mobile para encontrar e participar de ações ambientais, como reciclagem, distribuição de mudas e reflorestamento. Os eventos e participações podem ser integrados ao Supabase.

## Tecnologias

- React Native e Expo
- TypeScript
- React Navigation
- Supabase

## Estrutura

```text
src/
	app/          Inicialização, sessão e navegação por abas
	components/   Componentes reutilizáveis agrupados por área
	context/      Preferências e configurações compartilhadas
	data/         Categorias e dados demonstrativos
	hooks/        Estado, regras de tela e operações de dados
	lib/          Supabase, datas e integrações externas
	screens/      Composição visual das telas
	types/        Tipos compartilhados de navegação e domínio
supabase/       Esquema e scripts do banco
```

### Fluxo de responsabilidades

- `App.tsx` encaminha para `src/app/AppRoot.tsx`, que prepara as preferências e a sessão.
- `AppNavigator.tsx` define as abas e conecta cada rota à tela correspondente.
- `screens/` compõe a interface a partir de componentes; estado e operações ficam nos hooks correspondentes em `hooks/`.
- `components/` contém blocos visuais reutilizáveis. Estilos simples ficam próximos ao componente que os utiliza; os estilos dependentes de tema recebem `colors` por props.
- `data/`, `lib/` e `types/` mantêm dados, integrações e contratos compartilhados fora da interface.
- `MapScreen.tsx` é a implementação nativa; `MapScreen.web.tsx` é a alternativa para web, sem dependência do mapa nativo.

O material didático usa Expo Router, mas este projeto está configurado com React Navigation e `AppNavigator`. A separação entre navegação, telas, componentes e lógica é aplicada sem trocar o mecanismo de rotas existente.

## Executar

Instale as dependências e inicie o Expo:

```bash
npm install
npm start
```

Para abrir diretamente no navegador:

```bash
npm run web
```

O app pode ser executado no Expo Go sem credenciais do Supabase em modo local de visualização. Para autenticação, eventos e persistência remota, configure `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_ANON_KEY` em um arquivo `.env` local. O mapa Android usa tiles do OpenStreetMap sem chave; `EXPO_PUBLIC_GOOGLE_PLACES_API_KEY` é opcional para buscar locais adicionais.
