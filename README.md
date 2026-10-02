# EcoAção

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
