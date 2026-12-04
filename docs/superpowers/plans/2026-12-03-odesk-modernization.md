# O-Desk 2026 Modernization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Modernizar o TCC O-Desk (2020) em uma aplicação React + Vite + TypeScript + Tailwind 100% frontend com persistência em `localStorage`, preservando o código PHP original na branch `legacy-php-2020` e entregando visual operacional autoral (zero estética genérica de IA).

**Architecture:** SPA em React 19 + TypeScript com roteamento via `react-router-dom`, camada de domínio pura e testável (`src/store/domain.ts`) separada da persistência (`src/store/storage.ts`, chave `odesk_db_v1` e sessão `odesk_session_v1`), exposta via `OdeskProvider`. A interface segue escala estrita de `4px`, neutros grafite claros (`#FAFAFA`/`#FFFFFF`/`#F4F4F5`), acento único azul-cobalto (`#1D35B3`), tipografia `IBM Plex Sans` + `IBM Plex Mono` (`tabular-nums`) e ícones `lucide-react` 16px stroke 1.5.

**Tech Stack:** React, Vite, TypeScript, Tailwind CSS, React Router, Lucide React, Vitest, React Testing Library, jsdom.

**Spec:** [2026-12-03-odesk-modernization-design.md](file:///c:/Users/hettory.silva/Downloads/Projetos/odesk/docs/superpowers/specs/2026-12-03-odesk-modernization-design.md)

## Global Constraints

- **Ambiente Windows / Node v26:** Usar `npm.cmd` e `npx.cmd` em vez de `npm`/`npx` porque `npm.ps1` é bloqueado pela política de execução do PowerShell.
- **Preservação do legado:** Criar branch `legacy-php-2020` apontando para o commit original `4f1a5a3` antes de remover os arquivos PHP da raiz em `main`.
- **Persistência:** Chaves `odesk_db_v1` e `odesk_session_v1` em `localStorage`; nenhum backend ou chamada externa obrigatória.
- **Idioma:** Toda a interface, mensagens de erro e dados seed em Português do Brasil (`pt-BR`).
- **Diretriz visual anti-slop:** Neutros grafite `#FAFAFA` (app), `#F5F7FA` (landing), `#FFFFFF` (cards), `#F4F4F5` (elevado), texto `#171717` / `#525252` / `#737373`, hairline `rgba(23,23,23,0.08)`, acento único `#1D35B3` (hover `#16298E`); semântica contida em dot `6px` (`#DC2626`, `#D97706`, `#1D35B3`, `#16A34A`); `IBM Plex Sans` + `IBM Plex Mono` (pesos `400`/`500`, máx `600`, sentence case, sem `UPPERCASE` com tracking aberto, sem itálico); ícones `lucide-react` 16px stroke `1.5` neutros; zero gradientes de matiz, glows, blobs, emojis, exclamações, saudações genéricas, `animate-pulse`, `hover:scale` ou `transition-all`.
- **Assinatura do produto:** Protocolo monoespaçado `OD-XXXX` (ex.: `OD-0105`) com ponto semântico de `6px` consistente em todo chamado.
- **RBAC:** `9` (Admin), `8` (Responsável), `1` (Usuário) validados tanto na camada de domínio quanto na UI.

## Review Focus

1. **`localStorage` corrompido ou incompatível:** JSON inválido ou schema incompleto em `odesk_db_v1` não pode quebrar a inicialização — deve cair com segurança no seed padrão e recuperar o app (testado na Task 2).
2. **Integridade referencial em exclusões:** Excluir o próprio Admin logado, o último Admin do sistema, um Usuário que é responsável por local/chamado ou um Prédio/Local/Objeto em uso deve ser bloqueado com mensagem clara em `pt-BR` (testado na Task 2 e Task 7).
3. **E-mail duplicado com diferença de maiúsculas/espaços:** Cadastro ou edição de usuário com `HETTORY.SILVA@etec.sp.gov.br` (ou espaços nas pontas) deve ser rejeitado como duplicado contra `hettory.silva@etec.sp.gov.br` (testado na Task 2).
4. **Cascata Prédio → Local → Objeto com local sem objetos cadastrados:** Ao trocar de Prédio no formulário de chamado, o Local e o Objeto anteriores devem ser resetados para evitar enviar um `objetoId` que pertence a outro local; se um local recém-criado pelo Admin ainda não tiver objetos, o formulário deve informar claramente e impedir submissão inválida (testado na Task 6).
5. **Escalação de privilégio na edição de perfil:** Um usuário nível `1` ou `8` tentando alterar o próprio `nivel` ou editar outro usuário via chamada direta de função de domínio deve ser bloqueado com erro de permissão (testado na Task 2 e Task 7).

---

## File Structure

- `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/index.css`, `src/main.tsx`, `src/App.tsx` — Base Vite + React + Tailwind + rotas.
- `src/types/odesk.ts` — Tipos de domínio (`User`, `Predio`, `Local`, `Objeto`, `StatusId`, `Prioridade`, `Ocorrencia`, `Comentario`, `OdeskDatabase`, `ActionResult`).
- `src/data/seed.ts` — Dados iniciais profissionais (`createSeedDatabase()`).
- `src/store/domain.ts` — Operações puras com RBAC, integridade referencial, busca e agregações do dashboard.
- `src/store/storage.ts` — Leitura/escrita resiliente em `localStorage` (`odesk_db_v1`, `odesk_session_v1`).
- `src/utils/format.ts` — `formatProtocol(id)`, `formatDate(iso)`, `getInitials(nome, sobrenome)`, `STATUS_META`, `PRIORITY_META`, `ROLE_META`.
- `src/utils/imageResize.ts` — Redimensionamento de avatar em canvas (máx 256×256, Data URL ≤ 100 KB, validação de tipo).
- `src/context/OdeskContext.tsx` — Estado reativo global, autenticação, mutações e toasts.
- `src/components/ui/OdeskLogo.tsx` — Marca vetorial plana (engrenagem + lâmpada em `#1D35B3`).
- `src/components/ui/StatusIndicator.tsx`, `ProtocolCode.tsx`, `Avatar.tsx`, `Modal.tsx`, `ToastContainer.tsx` — Primitivos reutilizáveis anti-slop.
- `src/components/layout/AppShell.tsx`, `ProtectedRoute.tsx` — Shell responsivo (sidebar 248px + drawer mobile + topbar) e proteção de rotas.
- `src/pages/LandingPage.tsx`, `LoginPage.tsx` — Entrada pública e autenticação com acesso rápido demo.
- `src/pages/DashboardPage.tsx` — KPIs tabulares, gráfico principal largo (2/3) + fila recente (1/3).
- `src/pages/TicketsListPage.tsx`, `NewTicketPage.tsx`, `TicketDetailPage.tsx` — Fluxo completo de chamados e comentários.
- `src/pages/UsersPage.tsx`, `InfrastructurePage.tsx` — CRUD de usuários e cadastros administrativos (Prédios, Locais, Objetos).
- `src/test/setup.ts` + testes por módulo (`*.test.ts`, `*.test.tsx`).

---

### Task 1: Preservar Branch Legada e Configurar Base Vite + React + Tailwind + Vitest

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `index.html`, `src/index.css`, `src/main.tsx`, `src/App.tsx`, `src/test/setup.ts`, `src/App.test.tsx`, `.gitignore`
- Remove on `main` (preserved in `legacy-php-2020`): `chamados/`, `css/`, `fonts/`, `images/`, `img/`, `inc/`, `js/`, `php/`, `scss/`, `usuarios/`, `vendor/`, `config.php`, `index.html` (legado), `laravel.sql`, `login.php`

**Interfaces:**
- Produces: Projeto buildável com `npm.cmd run build`, testável com `npm.cmd test`, fontes `IBM Plex Sans` / `IBM Plex Mono` carregadas e tokens CSS definidos em `src/index.css`.

- [ ] **Step 1: Salvar o TCC 2020 na branch `legacy-php-2020` e commitar os docs atuais**

Run:
```bash
git -C odesk branch legacy-php-2020 4f1a5a378c1527ecc2d1617d2c81b4bf8f1d8148
git -C odesk branch -a
```
Expected: Branch `legacy-php-2020` criada no commit original `4f1a5a3` mantendo `main` ativa.

- [ ] **Step 2: Limpar os arquivos PHP/Bootstrap antigos de `main` mantendo `.git` e `docs/`**

Remove tracked legacy folders/files on `main` (`git rm -r chamados css fonts images img inc js php scss usuarios vendor config.php index.html laravel.sql login.php`). Verify `git status` shows only `docs/` untouched and legacy files staged for removal.

- [ ] **Step 3: Criar `package.json`, configurações TypeScript/Vite/Vitest e instalar dependências**

Create `package.json` with scripts: `dev` (`vite`), `build` (`tsc -b && vite build`), `preview` (`vite preview`), `test` (`vitest run`), `test:watch` (`vitest`). Dependencies: `react`, `react-dom`, `react-router-dom`, `lucide-react`. DevDependencies: `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom`, `tailwindcss`, `@tailwindcss/vite`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`.
Configure `vite.config.ts` with `plugins: [react(), tailwindcss()]`, `base: './'`, and Vitest `test: { environment: 'jsdom', setupFiles: './src/test/setup.ts', globals: true }`.
Install via `npm.cmd install` (with `BypassSandbox: true` if registry requires network).

- [ ] **Step 4: Criar `index.html`, `src/index.css`, `src/main.tsx`, `src/App.tsx` e teste smoke**

In `index.html`: `lang="pt-BR"`, title `O-Desk — Gestão de Manutenção Institucional`, favicon SVG inline do logo cobalto, Google Fonts para `IBM Plex Sans` (400, 500, 600) e `IBM Plex Mono` (400, 500).
In `src/index.css`: `@import "tailwindcss";` + `@theme` com fontes `--font-sans` (`IBM Plex Sans`, system-ui), `--font-mono` (`IBM Plex Mono`, monospace), cores semânticas da spec (`#FAFAFA`, `#F5F7FA`, `#FFFFFF`, `#F4F4F5`, `#171717`, `#525252`, `#737373`, `#1D35B3`, `#16298E`), curva `--ease-standard: cubic-bezier(0.22, 1, 0.36, 1)`.
Write failing smoke test `src/App.test.tsx`:
```ts
import { render, screen } from '@testing-library/react';
import { App } from './App';

test('renderiza a marca O-Desk na inicialização', () => {
  render(<App />);
  expect(screen.getByText(/O-Desk/i)).toBeInTheDocument();
});
```

- [ ] **Step 5: Executar testes e build para confirmar base saudável**

Run: `npm.cmd test` e `npm.cmd run build` (em `odesk/`)
Expected: 1 test passing, `dist/` gerado sem erros TypeScript.

- [ ] **Step 6: Commit**

```bash
git -C odesk add -A
git -C odesk commit -m "chore: preserve legacy PHP in branch and scaffold React Vite TypeScript base"
```

---

### Task 2: Tipos, Seed Profissional, Motor de Domínio (RBAC) e Storage Resiliente

**Files:**
- Create: `src/types/odesk.ts`, `src/utils/format.ts`, `src/data/seed.ts`, `src/store/storage.ts`, `src/store/domain.ts`
- Test: `src/store/domain.test.ts`, `src/store/storage.test.ts`

**Interfaces:**
- Produces:
  - Types in `src/types/odesk.ts`: `UserRole = 9 | 8 | 1`, `StatusId = 1 | 2 | 3 | 4`, `Prioridade = 'baixa' | 'media' | 'alta' | 'urgente'`, `User`, `Predio`, `Local`, `Objeto`, `Comentario`, `Ocorrencia`, `OdeskDatabase`, `ActionResult<T = void>`.
  - Helpers in `src/utils/format.ts`: `formatProtocol(id: number): string` (ex.: `OD-0105`), `formatDate(iso: string): string`, `getInitials(nome: string, sobrenome: string): string`, `STATUS_META`, `PRIORITY_META`, `ROLE_META`.
  - Seed in `src/data/seed.ts`: `createSeedDatabase(): OdeskDatabase`.
  - Storage in `src/store/storage.ts`: `DB_STORAGE_KEY = 'odesk_db_v1'`, `SESSION_STORAGE_KEY = 'odesk_session_v1'`, `loadDatabase(): OdeskDatabase`, `saveDatabase(db: OdeskDatabase): void`, `loadSessionUserId(): number | null`, `saveSessionUserId(id: number | null): void`, `resetStoredDatabase(): OdeskDatabase`.
  - Domain functions in `src/store/domain.ts`:
    - `authenticateUser(db, email, senha): ActionResult<User>`
    - `canEditTicket(actor, ticket): boolean`, `canDeleteTicket(actor, ticket): boolean`, `canCommentOnTicket(actor, ticket): boolean`, `canManageUsers(actor): boolean`, `canEditUser(actor, targetUserId): boolean`, `canManageInfrastructure(actor): boolean`
    - `createTicket(db, actor, input): ActionResult<{ db: OdeskDatabase; ticket: Ocorrencia }>`
    - `updateTicket(db, actor, ticketId, patch): ActionResult<{ db: OdeskDatabase; ticket: Ocorrencia }>`
    - `deleteTicket(db, actor, ticketId): ActionResult<OdeskDatabase>`
    - `addTicketComment(db, actor, ticketId, texto): ActionResult<{ db: OdeskDatabase; ticket: Ocorrencia }>`
    - `createUser(db, actor, input): ActionResult<{ db: OdeskDatabase; user: User }>`
    - `updateUser(db, actor, userId, patch): ActionResult<{ db: OdeskDatabase; user: User }>`
    - `deleteUser(db, actor, userId): ActionResult<OdeskDatabase>`
    - `createPredio / updatePredio / deletePredio`
    - `createLocal / updateLocal / deleteLocal`
    - `createObjeto / updateObjeto / deleteObjeto`
    - `getDashboardMetrics(db): DashboardMetrics`

- [ ] **Step 1: Escrever os testes que falham cobrindo domínio, RBAC, seed e Review Focus**

In `src/store/storage.test.ts`:
- `test('carrega seed padrão quando localStorage está vazio')`
- `test('recupera com seed padrão quando JSON em odesk_db_v1 está corrompido')` *(Review Focus #1)*
- `test('persiste e restaura sessão por ID')`

In `src/store/domain.test.ts`:
- `test('createSeedDatabase contém 3 prédios, 5 usuários, 10 locais e 10 chamados limpos sem texto impróprio')`
- `test('authenticateUser valida e-mail case-insensitive e retorna erro claro em credenciais inválidas')`
- `test('createTicket atribui automaticamente o responsavelId a partir do localId e cria log inicial')`
- `test('createTicket rejeita objetoId que não pertence ao localId selecionado')` *(Review Focus #4)*
- `test('updateTicket registra automaticamente comentário tipo status quando statusId muda e bloqueia usuário nível 1')`
- `test('createUser e updateUser rejeitam e-mail duplicado com diferença de caixa ou espaços')` *(Review Focus #3)*
- `test('updateUser impede usuário nível 1 ou 8 de elevar o próprio nível ou editar outro usuário')` *(Review Focus #5)*
- `test('deleteUser bloqueia exclusão do próprio Admin logado, do último Admin e de usuário vinculado a locais/chamados')` *(Review Focus #2)*
- `test('deletePredio, deleteLocal e deleteObjeto bloqueiam exclusão quando há registros filhos ou chamados vinculados')` *(Review Focus #2)*
- `test('formatProtocol gera código OD-0105 com 4 dígitos')`

- [ ] **Step 2: Rodar os testes para confirmar que falham antes da implementação**

Run: `npm.cmd test`
Expected: FAIL (módulos ainda não existem).

- [ ] **Step 3: Implementar `src/types/odesk.ts`, `src/utils/format.ts`, `src/data/seed.ts`, `src/store/storage.ts` e `src/store/domain.ts`**

Implementar todas as assinaturas listadas em `Interfaces`. Garantir:
- `seed.ts`: 3 prédios (`Etec Alberto Feres`, `Descentralizada Cesário Coimbra`, `Fatec`), 5 usuários da spec (Hettory, Livia, Mateus, Carlos Eduardo, Ana Beatriz, senha `123456`), 10 locais vinculados aos responsáveis Mateus/Carlos/Livia, objetos realistas por local, e 10 ocorrências (IDs `101..110`) cobrindo os 4 status e 4 prioridades com histórico realista.
- `domain.ts`: todas as mutações retornam novos objetos imutáveis (`ActionResult`) e validam permissões + integridade referencial no núcleo, nunca dependendo apenas da UI.

- [ ] **Step 4: Rodar os testes para verificar que todos passam**

Run: `npm.cmd test`
Expected: Todos os testes de `storage.test.ts` e `domain.test.ts` PASS.

- [ ] **Step 5: Commit**

```bash
git -C odesk add src/types src/utils/format.ts src/data src/store
git -C odesk commit -m "feat: add O-Desk domain model, clean seed, RBAC engine and resilient localStorage adapter"
```

---

### Task 3: Contexto React, Utilitário de Avatar e Primitivos de UI Anti-Slop

**Files:**
- Create: `src/utils/imageResize.ts`, `src/context/OdeskContext.tsx`, `src/components/ui/OdeskLogo.tsx`, `src/components/ui/StatusIndicator.tsx`, `src/components/ui/ProtocolCode.tsx`, `src/components/ui/Avatar.tsx`, `src/components/ui/Modal.tsx`, `src/components/ui/ToastContainer.tsx`
- Test: `src/context/OdeskContext.test.tsx`, `src/utils/imageResize.test.ts`

**Interfaces:**
- Consumes: `src/store/domain.ts`, `src/store/storage.ts`, `src/utils/format.ts`.
- Produces:
  - `OdeskProvider`, `useOdesk()` expondo `{ db, currentUser, toasts, dismissToast, login, loginDemoByRole, logout, resetDemoData, createTicket, updateTicket, deleteTicket, addComment, createUser, updateUser, deleteUser, createPredio, updatePredio, deletePredio, createLocal, updateLocal, deleteLocal, createObjeto, updateObjeto, deleteObjeto }`.
  - `resizeAvatarFile(file: File): Promise<ActionResult<string>>` (aceita apenas `image/*`, redimensiona para máx 256×256 e garante payload ≤ 100 KB).
  - Componentes visuais: `OdeskLogo`, `StatusIndicator`, `ProtocolCode`, `Avatar`, `Modal`, `ToastContainer`.

- [ ] **Step 1: Escrever testes que falham para `OdeskContext` e `imageResize`**

In `src/utils/imageResize.test.ts`:
- `test('rejeita arquivos que não são imagem com mensagem em pt-BR')`
- `test('rejeita arquivos acima de 5 MB antes de processar')`

In `src/context/OdeskContext.test.tsx`:
- `test('login autentica usuário, persiste sessão e logout limpa currentUser')`
- `test('resetDemoData restaura chamados iniciais e mantém sessão válida ou desloga com segurança')`

- [ ] **Step 2: Rodar os testes para confirmar falha**

Run: `npm.cmd test`
Expected: FAIL.

- [ ] **Step 3: Implementar `imageResize.ts`, `OdeskContext.tsx` e os primitivos em `src/components/ui/`**

Seguir rigorosamente a seção 7 da spec:
- `OdeskLogo`: SVG geométrico plano da engrenagem + lâmpada em `#1D35B3` + wordmark `O-Desk` em `IBM Plex Sans` peso `600`, sem sombra pesada ou gradiente.
- `StatusIndicator`: ponto circular `6px` na cor semântica + rótulo em sentence case.
- `ProtocolCode`: `OD-0105` em `font-mono tabular-nums text-xs text-[#525252]`.
- `Modal`: fundo `rgba(23,23,23,0.4)`, card `#FFFFFF` radius `12px`, foco acessível e fechamento via `Escape`.
- `ToastContainer`: notificações discretas no canto inferior direito com borda hairline e sem `animate-bounce`/`animate-pulse`.

- [ ] **Step 4: Rodar os testes para confirmar aprovação**

Run: `npm.cmd test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git -C odesk add src/utils/imageResize.ts src/context src/components/ui
git -C odesk commit -m "feat: add OdeskContext state provider, avatar resizer and UI primitives"
```

---

### Task 4: Landing Page Institucional (`/`) e Tela de Login (`/login`)

**Files:**
- Create: `src/pages/LandingPage.tsx`, `src/pages/LoginPage.tsx`
- Modify: `src/App.tsx`
- Test: `src/pages/LoginPage.test.tsx`

**Interfaces:**
- Consumes: `useOdesk()`, `OdeskLogo`, `StatusIndicator`, `ProtocolCode`.
- Produces: Rotas `/` (`LandingPage`) e `/login` (`LoginPage`).

- [ ] **Step 1: Escrever teste que falha para `LoginPage`**

In `src/pages/LoginPage.test.tsx`:
- `test('exibe erro ao submeter credenciais inválidas')`
- `test('autentica com 1 clique no atalho de conta demo Admin e navega para /app/dashboard')`
- `test('exibe os três perfis demo: Admin, Responsável e Usuário')`

- [ ] **Step 2: Rodar o teste para confirmar falha**

Run: `npm.cmd test`
Expected: FAIL.

- [ ] **Step 3: Implementar `LandingPage.tsx`, `LoginPage.tsx` e configurar rotas iniciais em `App.tsx`**

- `LandingPage.tsx`:
  - Fundo `#F5F7FA`, navbar quieta (logo O-Desk, âncoras *Como funciona*, *Recursos*, *Sobre*, link discreto `Entrar` e um único botão primário `#1D35B3` `Acessar sistema`).
  - Hero assimétrico (split 6/6 ou 5/7): à esquerda, título direto em `IBM Plex Sans` peso `500` (sem exclamação, sem hype), subtítulo conciso de 2 linhas, ação primária (`Entrar no sistema`) e secundária (`Como funciona`); à direita, **momento de produto real** — uma folha de ordem de serviço + lista real de 4 chamados do O-Desk com códigos `OD-XXXX` e pontos semânticos (zero blobs, zero gradientes).
  - Seção *Como funciona* (3 passos numerados em mono: `01` Registrar ocorrência em cascata, `02` Encaminhamento automático ao responsável, `03` Acompanhamento com histórico até a conclusão).
  - Seção *Recursos* (3 pilares originais do TCC: Usuários, Responsáveis, Resultados) + seção *Sobre o O-Desk* (contexto institucional Etec/Fatec) + rodapé limpo.
- `LoginPage.tsx`:
  - Layout calmo em `#FAFAFA`, cartão central `#FFFFFF` com hairline `#E5E5E5`, `OdeskLogo`, formulário e-mail + senha com validação e erro inline.
  - Bloco **Acesso rápido para demonstração** abaixo de divisor hairline com 3 linhas clicáveis limpas (Hettory Silva — Admin, Carlos Eduardo — Responsável, Ana Beatriz — Usuário) que fazem login em 1 clique e redirecionam para `/app/dashboard`.

- [ ] **Step 4: Rodar testes e build**

Run: `npm.cmd test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git -C odesk add src/pages/LandingPage.tsx src/pages/LoginPage.tsx src/pages/LoginPage.test.tsx src/App.tsx
git -C odesk commit -m "feat: implement institutional LandingPage and LoginPage with demo quick access"
```

---

### Task 5: Shell Autenticado (`/app/*`) e Painel de Controle (`/app/dashboard`)

**Files:**
- Create: `src/components/layout/ProtectedRoute.tsx`, `src/components/layout/AppShell.tsx`, `src/pages/DashboardPage.tsx`
- Modify: `src/App.tsx`
- Test: `src/pages/DashboardPage.test.tsx`

**Interfaces:**
- Consumes: `useOdesk()`, `getDashboardMetrics(db)`, `canManageInfrastructure(actor)`, `OdeskLogo`, `Avatar`, `StatusIndicator`, `ProtocolCode`, `Modal`.
- Produces: `ProtectedRoute`, `AppShell` (usado por todas as telas `/app/*`) e `DashboardPage` (`/app/dashboard`).

- [ ] **Step 1: Escrever testes que falham para `ProtectedRoute`, `AppShell` e `DashboardPage`**

In `src/pages/DashboardPage.test.tsx`:
- `test('redireciona visitante não autenticado de /app/dashboard para /login')`
- `test('exibe item Infraestrutura na sidebar para Admin e oculta para Usuário nível 1')`
- `test('renderiza os 4 KPIs corretos calculados a partir dos chamados do seed')`
- `test('restaura dados demo após confirmação no modal da topbar')`

- [ ] **Step 2: Rodar testes para confirmar falha**

Run: `npm.cmd test`
Expected: FAIL.

- [ ] **Step 3: Implementar `ProtectedRoute.tsx`, `AppShell.tsx`, `DashboardPage.tsx` e conectar em `App.tsx`**

- `AppShell.tsx`:
  - Sidebar desktop fixa `248px` em `#FFFFFF` com hairline direita; drawer deslizante no mobile.
  - Linhas de navegação `36px` de altura, gap `4px`, ícones `lucide-react` 16px stroke 1.5 alinhados numa coluna; item ativo com superfície `#F4F4F5` + texto `#171717` + indicador lateral cobalto discreto (sem gradiente/glow).
  - Itens: *Painel de Controle*, *Chamados*, *Novo Chamado*, *Usuários*, e *Infraestrutura* (somente Admin).
  - Topbar `60px` com nome da página atual (sem saudação genérica), botão discreto *Restaurar demo* (abre `Modal` de confirmação), perfil do usuário logado (`Avatar` + nome + cargo) e botão *Sair*.
- `DashboardPage.tsx`:
  - Cabeçalho com título `Painel de controle`, data/contexto e botão primário `Novo chamado`.
  - Linha de 4 KPI cards compactos de mesma altura (**somente rótulo, número `28px` peso `500` `tabular-nums` e legenda factual** — sem ícones decorativos ou sparklines): Total de chamados, Pendentes, Em análise e andamento, Concluídos (com % de resolução).
  - Grid assimétrico 12 colunas (`lg:col-span-8` + `lg:col-span-4`):
    - **Esquerda (8 col — único gráfico principal):** Gráfico SVG limpo de barras comparando volume por Prédio com barra empilhada/segmentada por Status (grade horizontal sutil, rótulos `IBM Plex Mono`, acento cobalto liderando e neutros/semântica contida, legenda clicável para filtrar na lista de chamados).
    - **Direita (4 col — lista estreita, não um segundo gráfico):** *Chamados recentes* (últimos 6 chamados com `ProtocolCode`, título, local e `StatusIndicator`, clicáveis para `/app/chamados/:id`).

- [ ] **Step 4: Rodar testes**

Run: `npm.cmd test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git -C odesk add src/components/layout src/pages/DashboardPage.tsx src/pages/DashboardPage.test.tsx src/App.tsx
git -C odesk commit -m "feat: add authenticated AppShell and DashboardPage with KPIs and primary chart"
```

---

### Task 6: Fluxo Completo de Chamados (Lista, Novo em Cascata, Detalhe/Edição e Timeline)

**Files:**
- Create: `src/pages/TicketsListPage.tsx`, `src/pages/NewTicketPage.tsx`, `src/pages/TicketDetailPage.tsx`
- Modify: `src/App.tsx`
- Test: `src/pages/TicketsFlow.test.tsx`

**Interfaces:**
- Consumes: `useOdesk()`, `canEditTicket`, `canDeleteTicket`, `canCommentOnTicket`, `ProtocolCode`, `StatusIndicator`, `Modal`.
- Produces: Rotas `/app/chamados`, `/app/chamados/novo`, `/app/chamados/:id`.

- [ ] **Step 1: Escrever testes que falham cobrindo lista, cascata e detalhe/comentários**

In `src/pages/TicketsFlow.test.tsx`:
- `test('TicketsListPage filtra chamados por busca textual, status e escopo')`
- `test('TicketsListPage oculta botões editar/excluir para Usuário nível 1 e exibe para Admin')`
- `test('NewTicketPage filtra locais pelo prédio, mostra responsável atribuído automaticamente e reseta objeto ao trocar prédio')` *(Review Focus #4)*
- `test('NewTicketPage informa e impede envio quando local selecionado não possui objetos cadastrados')` *(Review Focus #4)*
- `test('TicketDetailPage permite ao Responsável alterar status (registrando evento na timeline) e adicionar comentário')`

- [ ] **Step 2: Rodar testes para confirmar falha**

Run: `npm.cmd test`
Expected: FAIL.

- [ ] **Step 3: Implementar `TicketsListPage.tsx`, `NewTicketPage.tsx`, `TicketDetailPage.tsx` e rotas em `App.tsx`**

- `TicketsListPage.tsx`:
  - Barra de filtros compacta (busca, Status, Prédio, Prioridade, Escopo: *Todos* / *Criados por mim* / *Sob minha responsabilidade*).
  - Tabela desktop limpa (cabeçalho `#FAFAFA`, linhas com hover `#F4F4F5` e foco por teclado visível, colunas: Protocolo `OD-XXXX`, Título + Local/Prédio, Solicitante, Responsável, Prioridade, Status, Ações) + layout em cards no mobile (`< md`).
  - Ações contextuais respeitando RBAC + `Modal` de confirmação de exclusão.
- `NewTicketPage.tsx`:
  - Solicitante exibido em campo somente leitura.
  - Cascata **Prédio → Local → Objeto**: ao mudar Prédio limpa Local e Objeto; ao escolher Local exibe painel discreto mostrando o **Responsável atribuído automaticamente** (`nome sobrenome` + RM) e filtra os Objetos daquele Local; se o Local não tiver objetos, exibe aviso claro instruindo o Admin a cadastrar em Infraestrutura e desabilita o submit.
  - Campos Título, Prioridade, Descrição; ao criar redireciona para `/app/chamados/:id` com toast.
- `TicketDetailPage.tsx`:
  - Cabeçalho com `ProtocolCode`, título, `StatusIndicator`, prioridade e botão voltar.
  - Grid 2 colunas (`lg:col-span-8` conteúdo + timeline / `lg:col-span-4` ficha técnica e ações):
    - Ficha técnica: Prédio, Local, Objeto, Solicitante, Responsável, Aberto em, Atualizado em.
    - Painel de gestão (se `canEditTicket`): troca de Status, edição de campos (e seletor de Responsável somente para Admin) + botão Excluir (se `canDeleteTicket`) com `Modal`.
    - Timeline cronológica distinguindo visualmente eventos de mudança de status (`tipo: 'status'`) de comentários (`tipo: 'comentario'`), + formulário para novo comentário (se `canCommentOnTicket`).

- [ ] **Step 4: Rodar testes**

Run: `npm.cmd test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git -C odesk add src/pages/TicketsListPage.tsx src/pages/NewTicketPage.tsx src/pages/TicketDetailPage.tsx src/pages/TicketsFlow.test.tsx src/App.tsx
git -C odesk commit -m "feat: implement TicketsListPage, cascading NewTicketPage and TicketDetailPage with timeline"
```

---

### Task 7: Gestão de Usuários (`/app/usuarios`) e Infraestrutura (`/app/infraestrutura`)

**Files:**
- Create: `src/pages/UsersPage.tsx`, `src/pages/InfrastructurePage.tsx`
- Modify: `src/App.tsx`
- Test: `src/pages/AdminPages.test.tsx`

**Interfaces:**
- Consumes: `useOdesk()`, `canManageUsers`, `canEditUser`, `canManageInfrastructure`, `resizeAvatarFile`, `Avatar`, `Modal`.
- Produces: Rotas `/app/usuarios` e `/app/infraestrutura` (com guard de Admin).

- [ ] **Step 1: Escrever testes que falham para `UsersPage` e `InfrastructurePage`**

In `src/pages/AdminPages.test.tsx`:
- `test('UsersPage permite a Usuário nível 1 editar o próprio perfil sem exibir seletor de nível')` *(Review Focus #5)*
- `test('UsersPage permite ao Admin criar novo usuário e exibe erro ao tentar excluir usuário com chamados vinculados')` *(Review Focus #2)*
- `test('InfrastructurePage redireciona usuário não-Admin para /app/dashboard')`
- `test('InfrastructurePage cria novo prédio e bloqueia exclusão de prédio com locais vinculados exibindo mensagem clara')` *(Review Focus #2)*

- [ ] **Step 2: Rodar testes para confirmar falha**

Run: `npm.cmd test`
Expected: FAIL.

- [ ] **Step 3: Implementar `UsersPage.tsx`, `InfrastructurePage.tsx` e registrar em `App.tsx`**

- `UsersPage.tsx`:
  - Busca por nome/email/RM + filtro por perfil (*Todos*, *Admin*, *Responsável*, *Usuário*).
  - Tabela responsiva (Avatar, Nome completo, RM em mono, E-mail, Perfil, Ações — nunca exibe senhas).
  - Modal de **Visualizar**, **Criar** (Admin) e **Editar** (Admin para todos com seletor de nível; próprio usuário para si mesmo sem campo de nível).
  - Upload de avatar usando `resizeAvatarFile()` com pré-visualização imediata e botão *Remover foto*.
  - Exclusão com modal de confirmação exibindo erro amigável se bloqueada por integridade referencial.
- `InfrastructurePage.tsx`:
  - Guard de permissão: redireciona para `/app/dashboard` se `!canManageInfrastructure(currentUser)`.
  - 3 abas limpas (*Prédios*, *Locais*, *Objetos*) com contadores discretos em mono.
  - Em cada aba: listagem com contagem de vínculos + formulário/modal para criar, editar e excluir (com feedback claro quando a exclusão é bloqueada por vínculos).

- [ ] **Step 4: Rodar testes**

Run: `npm.cmd test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git -C odesk add src/pages/UsersPage.tsx src/pages/InfrastructurePage.tsx src/pages/AdminPages.test.tsx src/App.tsx
git -C odesk commit -m "feat: implement UsersPage with RBAC avatar upload and Admin InfrastructurePage"
```

---

### Task 8: Verificação Completa, Auditoria Anti-Slop e Execução ao Vivo no Navegador

**Files:**
- Modify (se necessário após auditoria): arquivos de UI em `src/pages/` e `src/components/`

**Interfaces:**
- Consumes: Aplicação completa construída nas Tasks 1–7.
- Produces: Build de produção verificado, suíte de testes 100% verde, auditoria anti-slop aprovada e servidor dev rodando para o usuário visualizar no navegador.

- [ ] **Step 1: Rodar typecheck, suíte completa de testes e build de produção**

Run:
```bash
npm.cmd test
npm.cmd run build
```
Expected: 100% dos testes passando e build de produção limpo em `dist/` sem warnings críticos ou erros TypeScript.

- [ ] **Step 2: Auditoria estática anti-slop em `src/`**

Verificar ausência de:
- `animate-pulse`, `animate-bounce`, `animate-ping`, `transition-all`, `hover:scale`
- `bg-gradient-`, `from-purple`, `shadow-[` colorido, emojis em strings de UI, exclamações em rótulos/títulos, `uppercase tracking-` em rótulos de seção.
Corrigir qualquer ocorrência encontrada e reexecutar `npm.cmd test` + `npm.cmd run build`.

- [ ] **Step 3: Iniciar servidor Vite fora do sandbox e inspecionar visualmente com o navegador**

Iniciar `npm.cmd run dev -- --host 127.0.0.1 --port 5173` como daemon com `BypassSandbox: true` (para ficar acessível tanto ao subagente `browser` quanto ao navegador do usuário).
Delegar ao subagente `browser` abrir `http://127.0.0.1:5173`, verificar visualmente Landing Page, Login (1 clique Admin), Dashboard, Chamados, Novo Chamado (cascata + responsável automático), Usuários e Infraestrutura em desktop e checar zero erros no console.

- [ ] **Step 4: Commit final de ajustes (se houver)**

```bash
git -C odesk status
```
Garantir working tree limpa e informar ao usuário a URL local rodando para ele explorar o novo O-Desk.
