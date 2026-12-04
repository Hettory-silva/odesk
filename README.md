<p align="center">
  <img src="./public/logo-odesk.png" alt="Logotipo O-Desk" width="320" />
</p>

<h3 align="center">Sistema de Gestão de Manutenção Institucional</h3>

<p align="center">
  React 19 · TypeScript · Vite · Tailwind CSS · Vitest
</p>

---

## Sobre o projeto

O **O-Desk** nasceu em 2020 como Trabalho de Conclusão de Curso (TCC) para facilitar a comunicação entre ocorrências de manutenção predial e as equipes responsáveis nas unidades **Etec Alberto Feres**, **Descentralizada Cesário Coimbra** e **Fatec**.

Esta branch (`v2-react-2026`) apresenta a **repaginação completa do projeto**, preservando a modelagem relacional e as regras de negócio originais — como o encaminhamento automático do chamado ao responsável cadastrado para cada local — em uma aplicação moderna 100% frontend com persistência local em `localStorage`, painel analítico e suíte de testes automatizados.

> A versão original do TCC de 2020 (PHP + MySQL + Bootstrap 4) permanece preservada intacta na branch [`main`](https://github.com/Hettory-silva/odesk/tree/main).

---

## Principais funcionalidades

- **Landing Page e Autenticação:** página institucional com prévia operacional do sistema e login com atalho de 1 clique para contas de demonstração.
- **Painel de Controle:** indicadores numéricos de chamados (total, pendentes, em análise/andamento e taxa de resolução), fila de ocorrências recentes e gráfico principal alternável entre **Volume por prédio** (barras segmentadas por status) e **Evolução no período** (gráfico de linha interativo comparando abertos × concluídos).
- **Fluxo completo de Chamados:**
  - Abertura em cascata **Prédio → Local → Objeto**, atribuindo automaticamente o responsável do local escolhido;
  - Busca textual, filtros por status, prédio, prioridade e escopo (*Todos*, *Criados por mim*, *Sob minha responsabilidade*);
  - Detalhe com ficha técnica, edição completa (inclusive localização em cascata) e linha do tempo cronológica de mudanças de status e comentários.
- **Gestão de Usuários e Perfis (RBAC):** controle de permissões em 3 níveis (**Admin**, **Responsável** e **Usuário**), com upload e compressão automática de foto de perfil no navegador.
- **Infraestrutura (Admin):** CRUD completo de **Prédios**, **Locais** (com vínculo de responsável automático) e **Objetos**, com proteção de integridade referencial contra exclusão ou movimentação que quebre chamados ativos.
- **Persistência local e reset demo:** dados salvos em `localStorage` (`odesk_db_v1`) com recuperação automática em caso de corrupção e botão para restaurar o conjunto inicial de demonstração.

---

## Contas de demonstração

A tela de `/login` oferece acesso rápido com 1 clique ou login manual com os dados abaixo:

| Perfil | Nível | Usuário | E-mail | Senha |
| --- | :---: | --- | --- | --- |
| **Admin** | `9` | Hettory Silva | `hettory.silva@etec.sp.gov.br` | `123456` |
| **Responsável** | `8` | Carlos Eduardo | `responsavel@etec.sp.gov.br` | `123456` |
| **Usuário** | `1` | Ana Beatriz | `aluno@etec.sp.gov.br` | `123456` |

---

## Como executar localmente

Pré-requisito: **Node.js 20+**

```bash
# 1. Clone a branch da versão modernizada
git clone -b v2-react-2026 https://github.com/Hettory-silva/odesk.git
cd odesk

# 2. Instale as dependências
npm install

# 3. Inicie o servidor de desenvolvimento
npm run dev
```

### Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor Vite em modo desenvolvimento |
| `npm test` | Executa a suíte completa de testes unitários e de interface (49 testes) |
| `npm run build` | Valida tipos com TypeScript (`tsc -b`) e gera o build de produção em `dist/` |
| `npm run preview` | Serve localmente o build gerado em `dist/` |

---

## Estrutura de branches

| Branch | Conteúdo |
| --- | --- |
| `main` | Versão original do TCC de 2020 (PHP procedural, MySQL/`laravel.sql`, Bootstrap 4) |
| `v2-react-2026` | Versão modernizada em React, TypeScript, Vite e Tailwind CSS |

---

## Stack utilizada

- **Frontend:** React 19, TypeScript, React Router v7
- **Estilo e ícones:** Tailwind CSS v4, Lucide React, tipografia `Plus Jakarta Sans`, `Inter` e `JetBrains Mono`
- **Testes e build:** Vite 6, Vitest, React Testing Library, jsdom

---

## Autor

Desenvolvido por **Hettory Silva** ([@Hettory-silva](https://github.com/Hettory-silva)).
