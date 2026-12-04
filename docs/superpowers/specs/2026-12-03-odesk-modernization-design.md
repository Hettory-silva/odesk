# O-Desk — Design de Modernização (TCC 2020 → 2026)

**Data:** 2026-12-03
**Status:** Aprovado (com diretriz anti-"cara de IA" incorporada)
**Repositório:** `c:\Users\hettory.silva\Downloads\Projetos\odesk`

---

## 1. Intenção e Contexto (O Porquê)

O **O-Desk** foi originalmente desenvolvido em 2020 como projeto de TCC (curso técnico — Etec Alberto Feres / Descentralizada Cesário Coimbra / Fatec) em PHP procedural + MySQL + Bootstrap 4 (CoolAdmin). O objetivo da modernização é **repaginar completamente o sistema com arquitetura, interface e recursos atuais**, mantendo viva a proposta original de gestão de manutenção predial/institucional, para que o projeto rode facilmente em qualquer máquina com Node.js e possa ser apresentado em portfólio ou demonstrações.

---

## 2. Objetivos, Não-Objetivos e Anti-Objetivos

### Objetivos
- Preservar o código original de 2020 no histórico Git em uma branch dedicada (`legacy-php-2020`) antes de substituir a raiz do projeto.
- Reconstruir 100% do domínio original do O-Desk: Landing Page institucional, Login com 3 perfis de acesso (*Admin*, *Responsável*, *Usuário*), gestão de Chamados/Ocorrências (com cascata **Prédio → Local → Objeto** e atribuição automática do responsável pelo local) e gestão de Usuários.
- Completar funcionalidades planejadas mas inacabadas no TCC de 2020:
  - **Painel de Controle (Dashboard)** real com KPIs e gráficos;
  - **Histórico / Comentários** nos chamados (o campo `comentario` já existia no schema original);
  - **Gestão de Infraestrutura** (CRUD de Prédios, Locais e Objetos pelo Admin).
- Funcionar 100% no navegador com persistência em `localStorage`, seed inicial profissional e opção de restaurar os dados de demonstração.
- Entregar identidade visual limpa e contemporânea, fiel ao DNA azul-cobalto + engrenagem/lâmpada do logo original do O-Desk.

### Não-Objetivos
- Backend real, API REST externa ou banco de dados na nuvem (o usuário escolheu explicitamente a opção 100% frontend com `localStorage`).
- Envio real de e-mails, integração OAuth/SSO ou upload para storage externo (avatares são convertidos e redimensionados localmente no navegador).
- Suporte a PHP ou MySQL na versão nova.

### Anti-Objetivos (O que caracterizaria falha)
- Carregar os registros de teste impróprios do dump `laravel.sql` original (ex.: ocorrências `#10` e `#24`).
- Quebrar as regras de permissão entre *Admin (9)*, *Responsável (8)* e *Usuário (1)*.
- Deixar links mortos, botões sem ação ou menus invertidos (problemas presentes na versão 2020).
- Entregar uma interface genérica com estética "AI slop" (gradientes roxos/neon, excesso de sombras ou textos vazios).

---

## 3. Restrições Técnicas e de Ambiente

- **Ambiente local:** Windows sem PHP/MySQL/Docker; **Node.js v26.13.1** instalado.
- **Execução no PowerShell:** `npm.ps1` é bloqueado pela política de execução local; comandos de build/dev/instalação devem usar `npm.cmd` / `npx.cmd`.
- **Idioma da UI:** Português do Brasil (`pt-BR`).
- **Responsividade:** Totalmente funcional em desktop (sidebar fixa) e mobile (menu drawer + tabelas/listas adaptadas).
- **Persistência:** `localStorage` com chave versionada (`odesk_db_v1`) e sessão separada (`odesk_session_v1`).

---

## 4. Abordagens Consideradas

| Abordagem | Trade-offs | Decisão |
|---|---|---|
| **1. Next.js + TypeScript + Tailwind + SQLite local (`node:sqlite`)** | Full-stack real com banco relacional local zero-config, mas exige migração de banco para deploy serverless (ex.: Vercel). | Descartada |
| **2. Next.js + TypeScript + Tailwind + Supabase** | Pronto para produção na nuvem desde o início, mas requer conta/projeto Supabase, `.env`, migrações e internet ativa. | Descartada |
| **3. React + Vite + TypeScript + Tailwind (100% Frontend com `localStorage`)** | Sem backend compartilhado entre dispositivos, mas construção enxuta, execução imediata local e deploy estático gratuito em qualquer plataforma (Vercel, Netlify, GitHub Pages). | **Escolhida pelo usuário** |

**Motivo da escolha:** Prioridade em simplicidade para rodar, visualizar e publicar o TCC repaginado sem dependências de servidor ou banco externo.

---

## 5. Modelo de Dados e Regras de Domínio

### 5.1 Entidades (`odesk_db_v1`)

- **`User`**
  - `id: number`
  - `nome: string`
  - `sobrenome: string`
  - `rm: string` (Registro de Matrícula / identificação institucional)
  - `email: string` (único, case-insensitive)
  - `senha: string` *(proposta: armazenada no store demo apenas para validação local do formulário de login, sem afirmação de segurança de produção)*
  - `nivel: 9 | 8 | 1` (`9` = Admin, `8` = Responsável, `1` = Usuário)
  - `avatar?: string` (Data URL comprimido ≤ 100 KB ou `undefined` para avatar com iniciais)
  - `createdAt: string` (ISO 8601)

- **`Predio`**
  - `id: number`
  - `nome: string`
  - `createdAt: string`

- **`Local`**
  - `id: number`
  - `predioId: number` (FK → `Predio.id`)
  - `nome: string`
  - `responsavelId: number` (FK → `User.id`, preferencialmente `nivel` 8 ou 9)
  - `createdAt: string`

- **`Objeto`**
  - `id: number`
  - `localId: number` (FK → `Local.id`)
  - `nome: string`
  - `createdAt: string`

- **`StatusId`** (preservando os 4 status do TCC)
  - `1`: `Pendente`
  - `2`: `Em Análise`
  - `3`: `Em Andamento`
  - `4`: `Concluída`

- **`Prioridade`** *(proposta do designer para enriquecer a triagem)*
  - `'baixa' | 'media' | 'alta' | 'urgente'`

- **`Ocorrencia` (Chamado)**
  - `id: number`
  - `titulo: string`
  - `descricao: string`
  - `prioridade: Prioridade`
  - `criadoPorId: number` (FK → `User.id`)
  - `responsavelId: number` (FK → `User.id`, preenchido automaticamente a partir de `Local.responsavelId` na criação; pode ser reatribuído pelo Admin na edição)
  - `predioId: number` (derivável ou armazenado para integridade junto ao `localId`)
  - `localId: number` (FK → `Local.id`)
  - `objetoId: number` (FK → `Objeto.id`)
  - `statusId: StatusId` (padrão `1` = Pendente na criação)
  - `comentarios: Comentario[]`
  - `createdAt: string`
  - `updatedAt: string`

- **`Comentario`**
  - `id: string`
  - `autorId: number`
  - `texto: string`
  - `tipo: 'comentario' | 'status'`
  - `createdAt: string`

### 5.2 Matriz de Permissões (RBAC)

| Ação | Usuário (`1`) | Responsável (`8`) | Admin (`9`) |
|---|---|---|---|
| Ver Landing e fazer Login | Sim | Sim | Sim |
| Ver Dashboard | Sim (visão geral + seus chamados) | Sim (visão geral + sua fila) | Sim (visão completa) |
| Listar e visualizar detalhes de chamados | Sim | Sim | Sim |
| Abrir novo chamado | Sim | Sim | Sim |
| Comentar em chamados | Nos chamados que criou | Nos que criou ou é responsável | Em qualquer chamado |
| Editar chamado / alterar status | Não | Somente nos chamados sob sua responsabilidade | Em qualquer chamado (inclusive reatribuir responsável) |
| Excluir chamado | Não | Somente nos chamados sob sua responsabilidade | Em qualquer chamado |
| Listar e visualizar usuários | Sim (sem ver senhas) | Sim (sem ver senhas) | Sim |
| Editar próprio perfil (nome, sobrenome, RM, email, senha, avatar) | Sim (sem alterar nível) | Sim (sem alterar nível) | Sim |
| Criar, editar qualquer usuário, alterar nível, excluir usuário | Não | Não | Sim (impedir excluir a si mesmo ou o último Admin) |
| Gerenciar Prédios, Locais e Objetos | Não | Não | Sim |
| Restaurar dados demo | Sim (com confirmação) | Sim (com confirmação) | Sim (com confirmação) |

### 5.3 Dados Iniciais (Seed Profissional)

Inspirado no [laravel.sql](file:///c:/Users/hettory.silva/Downloads/Projetos/odesk/laravel.sql) original, porém limpo:
- **Prédios (3):** `Etec Alberto Feres`, `Descentralizada Cesário Coimbra`, `Fatec`.
- **Usuários (5):**
  - `Hettory Silva` (`hettory.silva@etec.sp.gov.br` / `123456`, RM `60653`, Admin `9`)
  - `Livia Meliato` (`livia.meliato@etec.sp.gov.br` / `123456`, RM `22643`, Admin `9`)
  - `Mateus Santo` (`mateus.santo@etec.sp.gov.br` / `123456`, RM `21081`, Responsável `8`)
  - `Carlos Eduardo` (`responsavel@etec.sp.gov.br` / `123456`, RM `10420`, Responsável `8`)
  - `Ana Beatriz` (`aluno@etec.sp.gov.br` / `123456`, RM `61204`, Usuário `1`)
- **Locais (10+):** Sala de Aula 01, Lab. Informática 1/2/3, Banheiro Bloco A, Biblioteca, Auditório (distribuídos nos 3 prédios e vinculados aos Responsáveis).
- **Objetos:** Janela, Lousa, Cadeira, Projetor, Ar-condicionado, Computador, Iluminação, Torneira (vinculados aos locais correspondentes).
- **Chamados iniciais (8–10):** Ocorrências realistas de manutenção escolar (ex.: janela com trinco quebrado na Sala de Aula 01, projetor sem sinal no Lab. Informática 1, torneira com vazamento no Banheiro, ar-condicionado sem gelar no Auditório), distribuídas nos 4 status e com histórico de comentários em parte delas.

---

## 6. Telas, Rotas e Fluxos

1. **Landing Page (`/`)**
   - Navbar com logo O-Desk (SVG redesenhado mantendo engrenagem + lâmpada azul-cobalto), âncoras (*Como funciona*, *Recursos*, *Sobre*) e botão **Entrar**.
   - Hero institucional direto ao ponto (sem botão morto), com CTA para `/login` e prévia visual limpa da interface do sistema.
   - Seção de 3 pilares do TCC original (*Usuários*, *Responsáveis*, *Resultados*) + fluxo em 3 passos (*1. Registre a ocorrência → 2. Direcionamento automático ao responsável → 3. Acompanhe até a conclusão*) + seção *Sobre o O-Desk*.

2. **Login (`/login`)**
   - Formulário com e-mail e senha + mensagens de erro claras.
   - Bloco **"Acesso rápido (Contas Demo)"** com 3 botões (Admin, Responsável, Usuário) que autenticam com 1 clique para facilitar demonstração/portfólio.
   - Redirecionamento pós-login para `/app/dashboard`.

3. **Shell Autenticado (`/app/*`)**
   - Proteção de rota (redireciona para `/login` se não autenticado).
   - Sidebar desktop / drawer mobile:
     - **Painel de Controle** (`/app/dashboard`)
     - **Chamados** (`/app/chamados`)
     - **Novo Chamado** (`/app/chamados/novo`)
     - **Usuários** (`/app/usuarios`)
     - **Infraestrutura** (`/app/infraestrutura` — visível apenas para Admin)
   - Topbar com título da página atual, identificação do usuário logado (avatar, nome, badge de perfil), ação discreta para **Restaurar Demo** (modal de confirmação) e botão **Sair**.

4. **Painel de Controle (`/app/dashboard`)**
   - 4 KPI cards: Total de Chamados, Pendentes, Em Andamento/Análise, Concluídos (com % de resolução).
   - 2 gráficos limpos:
     - Distribuição de chamados por **Status**;
     - Volume de chamados por **Prédio** (ou Local).
   - Lista de **Chamados Recentes** com link direto para o detalhe e CTA **Abrir Chamado**.

5. **Lista de Chamados (`/app/chamados`)**
   - Busca textual (título, descrição, local, objeto, solicitante, responsável).
   - Filtros por **Status**, **Prédio**, **Prioridade** e escopo (*Todos*, *Criados por mim*, *Sob minha responsabilidade*).
   - Tabela responsiva (cards em telas pequenas) com ID, Título + Local/Prédio, Solicitante, Responsável, Prioridade, Status (badge semântico) e ações (*Ver*, *Editar* se permitido, *Excluir* com modal de confirmação se permitido).

6. **Abrir Chamado (`/app/chamados/novo`)**
   - Campo solicitante (somente leitura, usuário logado).
   - Seleção em cascata: **Prédio** → filtra **Locais** daquele prédio → ao selecionar o Local, exibe imediatamente um banner/badge informando o **Responsável atribuído automaticamente** e filtra os **Objetos** vinculados àquele local.
   - Campos: Título, Prioridade, Descrição.
   - Ao salvar, cria com status `Pendente`, registra evento inicial no histórico e redireciona para o detalhe do chamado com toast de confirmação.

7. **Detalhe e Edição do Chamado (`/app/chamados/:id`)**
   - Cabeçalho com protocolo (`#ID`), título, badge de status e prioridade.
   - Metadados estruturados: Prédio, Local, Objeto, Criado por, Responsável, Data de abertura e última atualização.
   - **Painel de Gestão** (visível para Admin e Responsável dono do chamado): alteração rápida de Status, edição de Título/Local/Objeto/Prioridade/Descrição (e reatribuição de Responsável para Admin) + botão Excluir com confirmação.
   - **Linha do tempo / Comentários**: lista cronológica de mudanças de status e comentários, com caixa para enviar novo comentário (para quem tem permissão).

8. **Usuários (`/app/usuarios`)**
   - Listagem com busca e filtro por perfil (*Admin*, *Responsável*, *Usuário*).
   - Modal ou painel lateral para **Visualizar**, **Criar** (Admin) e **Editar** (Admin para todos; próprio usuário para si mesmo sem alterar nível).
   - Upload de foto de perfil com pré-visualização e redimensionamento automático no cliente (máximo 256×256 JPEG/WebP em Data URL) + botão remover foto.
   - Validação de e-mail único e proteção contra exclusão de usuário que seja o próprio Admin logado ou que possua vínculos ativos (ou transferência/aviso claro).

9. **Infraestrutura (`/app/infraestrutura`, somente Admin)**
   - Interface em 3 abas: **Prédios**, **Locais** (com seleção de Prédio e Responsável) e **Objetos** (com seleção de Local).
   - Criar, editar e excluir registros; bloqueia exclusão de Prédio/Local/Objeto em uso por outros registros ou chamados, exibindo mensagem explicativa.

---

## 7. Direção Visual & Regras Anti-"Cara de IA" *(Critério explícito do usuário)*

### Direção (5 pilares)
- **Produto:** Sistema institucional de manutenção predial para escolas técnicas (Etec/Fatec) que encaminha cada ocorrência diretamente ao responsável pelo local.
- **Caráter:** `preciso, direto, operacional`.
- **Mundo:** Ordens de serviço, planta técnica e caderno de manutenção escolar — superfícies neutras limpas com tinta azul-cobalto do logo original do O-Desk.
- **Momentos de destaque:** (1) Na Landing, uma prévia fiel de ordem de serviço + lista real de chamados em vez de ilustrações genéricas; (2) No Dashboard, um gráfico principal largo (2/3 da largura) de chamados por prédio/status ao lado de uma fila estreita de chamados recentes (sem dois gráficos idênticos lado a lado).
- **Detalhe assinatura:** Código de protocolo técnico monoespaçado (`OD-0105`) com ponto semântico discreto (`6px`) consistente em todas as listas, cabeçalhos e referências de chamado.

### Tokens e Regras de Acabamento
- **Neutros (Grafite claro no app / Tinta leve na landing):**
  - Fundo da aplicação: `#FAFAFA` (landing `#F5F7FA`)
  - Superfície de cartões: `#FFFFFF`
  - Superfície elevada / linha ativa / input: `#F4F4F5`
  - Bordas hairlines discretas: `rgba(23, 23, 23, 0.08)` (`#E5E5E5`)
  - Texto em 3 níveis: primário `#171717`, secundário `#525252`, muted `#737373`
- **Acento único de marca:** Azul-cobalto do logo original (`#1D35B3`, hover `#16298E`), usado com parcimônia apenas na ação primária, item selecionado e destaque principal. Contraste ≥ 4.5:1.
- **Semântica contida (ponto de 6px + texto neutro ou tag discreta, sem neon):**
  - `Pendente`: `#DC2626`
  - `Em Análise`: `#D97706`
  - `Em Andamento`: `#1D35B3`
  - `Concluída`: `#16A34A`
- **Tipografia:** `IBM Plex Sans` (interface) + `IBM Plex Mono` (protocolos `OD-XXXX`, RMs, contadores e datas com `tabular-nums`). Pesos `400` e `500` (`600` no máximo em destaques raros; sem headings `700–900`). Sentence case em todos os rótulos (sem `UPPERCASE` com tracking aberto, sem itálico para ênfase).
- **Ícones:** Apenas `lucide-react`, tamanho `16px`, traço `1.5`, sempre na cor do texto secundário/muted (nunca ícones coloridos ou emojis).
- **Proibições absolutas (anti-slop):**
  - Zero gradientes de matiz, zero texto gradiente, zero glows, zero blobs decorativos, zero sombras coloridas.
  - Zero emojis na interface, zero pontos de exclamação, zero saudações genéricas ("Bem-vindo de volta!"), zero slogans de marketing ("revolucione", "sem ruído", "inteligente").
  - Zero `animate-pulse`, `animate-bounce`, `hover:scale` em cards ou `transition-all`. Apenas transições nomeadas (`transition-colors`, `transition-opacity`) com curva `cubic-bezier(0.22, 1, 0.36, 1)` em 150ms.
  - KPI cards mostram apenas rótulo, número grande tabular e legenda factual — sem ícones decorativos nem mini-gráficos dentro dos cards.
  - Escala de espaçamento estritamente em múltiplos de `4px` e raios aninhados coerentes (`6px` tags, `8px` inputs/botões, `12px` cards).
  - Logo vetorial plano em SVG mantendo a engrenagem + lâmpada do O-Desk original em cor sólida `#1D35B3` (sem sombra pesada).

---

## 8. O Que Fica a Cargo do Implementador

- Estrutura exata de pastas dentro de `src/` (ex.: `types/`, `data/`, `store/`, `components/`, `pages/`).
- Escolha da biblioteca de roteamento (`react-router-dom`) e gráficos (`recharts` ou componentes SVG leves responsivos).
- Implementação de toasts/notificações e modais reutilizáveis.
- Testes automatizados (Vitest) cobrindo a camada de regras de domínio (RBAC, criação de chamado com atribuição automática de responsável, cascata Prédio→Local→Objeto, validações de exclusão e reset de seed).
- Configuração de `vite.config.ts` com `base` compatível com deploy estático.
