<p align="center">
  <img src="./public/logo-odesk.png" alt="O-Desk" width="280" />
</p>

<p align="center">
  <strong>Sistema de gestão de chamados e manutenção predial institucional</strong>
</p>

---

## Sobre

O **O-Desk** foi criado originalmente em 2020 como projeto de TCC para agilizar o registro e acompanhamento de ocorrências de manutenção escolar (Etec/Fatec).

Esta versão (`v2-react-2026`) moderniza o projeto original para **React, TypeScript e Tailwind CSS**, rodando 100% no navegador com persistência em `localStorage` e sem depender de servidor PHP ou MySQL.

## O que o sistema faz

- **Abertura guiada em cascata:** selecione **Prédio → Local → Objeto** e o chamado é direcionado automaticamente ao responsável daquele ambiente.
- **Painel de controle:** visão geral dos chamados com gráfico por prédio e curva de evolução (abertos × concluídos).
- **Acompanhamento completo:** busca, filtros por status e prioridade, edição de ocorrências e histórico cronológico de comentários.
- **Controle por perfil:** permissões separadas para **Admin**, **Responsável** e **Usuário**, além da gestão de usuários e infraestrutura (prédios, locais e objetos).

## Como executar

```bash
git clone -b v2-react-2026 https://github.com/Hettory-silva/odesk.git
cd odesk
npm install
npm run dev
```

Na tela de `/login`, há botões de **acesso rápido** com contas de demonstração para testar os três perfis (Admin, Responsável e Usuário).

## Tecnologias

React 19 · TypeScript · Vite · Tailwind CSS · React Router · Vitest

---

<p align="center">
  Desenvolvido por <a href="https://github.com/Hettory-silva">Hettory Silva</a> · Versão original do TCC (2020) preservada na branch <code>main</code>
</p>
