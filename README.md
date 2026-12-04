<p align="center">
  <img src="./public/logo-odesk.png" alt="Logotipo O-Desk" width="300" />
</p>

<p align="center">
  <strong>Sistema web de gestão de chamados e manutenção predial institucional</strong>
</p>

<p align="center">
  <img src="./docs/assets/preview-home.png" alt="Tela inicial do O-Desk" width="100%" />
</p>

---

## Sobre o projeto

O **O-Desk** nasceu em 2020 como Trabalho de Conclusão de Curso (TCC) com o objetivo de eliminar a comunicação informal e os atrasos na manutenção predial de escolas técnicas (**Etec Alberto Feres**, **Descentralizada Cesário Coimbra** e **Fatec**).

Em vez de depender de recados verbais ou planilhas soltas, o sistema centraliza cada problema em um protocolo único (`OD-XXXX`), identifica automaticamente quem é o responsável técnico pelo ambiente informado e registra toda a evolução do atendimento até a conclusão.

Esta edição moderniza o sistema original para **React, TypeScript e Tailwind CSS**, preservando todas as regras de negócio da modelagem original e trazendo uma interface responsiva, painel de métricas, histórico de comentários e persistência local no navegador (`localStorage`) — pronta para rodar sem precisar instalar PHP ou banco de dados externo.

---

## Como o sistema funciona

### 1. Abertura de chamados em cascata com responsável automático
Ao abrir uma nova ocorrência, o solicitante seleciona **Prédio → Local → Objeto**, define a prioridade e descreve o problema. Os campos filtram entre si em cascata para evitar registros imprecisos e, assim que o local é escolhido, o O-Desk atribui automaticamente o responsável cadastrado para aquela sala ou laboratório.

### 2. Painel de controle com métricas em tempo real
O dashboard consolida os principais indicadores operacionais (total de ocorrências, pendências, chamados em análise/andamento e taxa de resolução), exibe a fila dos chamados mais recentes e traz um gráfico principal com duas visões:
- **Por prédio:** barras segmentadas por etapa de atendimento em cada unidade;
- **Evolução:** gráfico de linha interativo comparando a curva acumulada de chamados abertos e concluídos ao longo do tempo.

### 3. Acompanhamento e linha do tempo
Na lista de chamados, é possível pesquisar por protocolo, título, local ou responsável, além de filtrar por status, prédio, prioridade e escopo (*Todos*, *Criados por mim* ou *Sob minha responsabilidade*). Cada chamado conta com ficha técnica completa, edição dos dados e histórico cronológico registrando automaticamente cada troca de status junto aos comentários da equipe.

### 4. Controle de acesso por perfil e infraestrutura
O sistema aplica permissões separadas em três níveis:
- **Usuário:** abre chamados, acompanha o andamento e comenta nas próprias ocorrências;
- **Responsável:** gerencia os chamados atribuídos aos locais sob sua responsabilidade, atualiza status e registra observações técnicas;
- **Admin:** acesso completo ao sistema, incluindo cadastro de usuários (com foto de perfil redimensionada no navegador) e o módulo de **Infraestrutura** para gerenciar **Prédios**, **Locais** e **Objetos** com proteções de integridade referencial.

---

## Como executar localmente

Pré-requisito: **Node.js 20+**

```bash
# Clone o repositório
git clone -b v2-react-2026 https://github.com/Hettory-silva/odesk.git
cd odesk

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

Depois de iniciar, abra o endereço local exibido pelo Vite no navegador. Na tela de **Login**, utilize os botões de **acesso rápido de demonstração** para experimentar o sistema em qualquer um dos três perfis — todas as alterações ficam salvas localmente e podem ser restauradas a qualquer momento pelo botão **Restaurar demo**.

### Testes e build

```bash
# Executar a suíte completa de testes automatizados (49 testes)
npm test

# Gerar o build de produção em dist/
npm run build
```

---

## Tecnologias utilizadas

- **Interface:** React 19, TypeScript, React Router v7, Tailwind CSS v4 e Lucide Icons
- **Tipografia:** Plus Jakarta Sans, Inter e JetBrains Mono
- **Qualidade e build:** Vite 6, Vitest, React Testing Library e jsdom

---

<p align="center">
  Desenvolvido por <a href="https://github.com/Hettory-silva">Hettory Silva</a>
</p>
