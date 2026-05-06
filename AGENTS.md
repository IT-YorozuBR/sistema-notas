# CLAUDE.md

## Visão geral do projeto

Este projeto é um sistema web interno para controle de chamados da Moot Consulting, utilizado pelo setor de TI.

Atualmente, o controle é feito em uma planilha Excel. A empresa já utiliza a plataforma oficial da Moot para abertura e tratativa dos chamados. Portanto, este sistema **não substitui** a plataforma da Moot e **não deve abrir chamados diretamente nela**.

O objetivo do sistema é registrar internamente os chamados já existentes na plataforma da Moot, permitindo controle de horas, acompanhamento de status, geração de dashboards e relatórios internos.

---

## Regras obrigatórias do projeto

### Não implementar autenticação

Este sistema **não possui login**.

Regras obrigatórias:

- Não criar tela de login.
- Não criar sistema de autenticação.
- Não criar controle de usuários.
- Não criar perfis de acesso.
- Não criar permissões por perfil.
- Não criar senha de administrador.
- Não criar modo somente leitura.
- Não criar middleware de autenticação.
- Não criar tabela de usuários.
- Não usar NextAuth, Auth.js, JWT, bcrypt ou sessões.
- Ao acessar o site, qualquer pessoa pode visualizar, cadastrar, editar e excluir registros.

O sistema deve abrir diretamente no dashboard ou na tela principal.

---

## Stack obrigatória

Utilizar:

- Next.js com App Router
- TypeScript
- PostgreSQL Neon
- Prisma ORM
- Tailwind CSS
- shadcn/ui
- Recharts
- Deploy preparado para Vercel

Não trocar a stack sem necessidade.

---

## Objetivo do MVP

Criar um sistema simples, moderno e responsivo para substituir a planilha de controle interno de chamados da Moot.

O MVP deve permitir:

- Cadastrar chamados já existentes na plataforma Moot.
- Editar chamados.
- Excluir chamados.
- Listar chamados com filtros.
- Controlar horas mensais contratadas.
- Exibir dashboard com indicadores.
- Gerar relatórios.
- Exportar dados em CSV ou Excel.
- Gerenciar cadastros auxiliares.

---

## Conceito principal

A plataforma Moot continua sendo usada para:

- Abrir chamados.
- Tratar chamados.
- Finalizar chamados.

Este sistema interno serve apenas para:

- Registrar o número do chamado Moot.
- Controlar o acompanhamento interno.
- Analisar horas usadas.
- Criar histórico interno.
- Gerar indicadores para a TI.

Nunca implementar integração com a Moot, a menos que seja solicitado depois.

---

## Estrutura principal do sistema

Menu lateral sugerido:

- Dashboard
- Chamados Moot
- Novo Chamado
- Relatórios
- Técnicos Moot
- Setores
- Categorias
- Limite de Horas

---

## Funcionalidades obrigatórias

### 1. Dashboard

Criar dashboard com cards e gráficos.

Indicadores obrigatórios:

- Total de chamados no mês
- Chamados em aberto
- Chamados em andamento
- Chamados concluídos
- Horas usadas no mês
- Saldo de horas do contrato
- Horas excedidas
- Chamados críticos
- Tempo médio de fechamento
- Consumo mensal das horas

Gráficos obrigatórios:

- Chamados por mês
- Horas usadas por mês
- Chamados por setor
- Chamados por categoria
- Chamados por técnico Moot
- Chamados por prioridade

O limite padrão mensal é de 20 horas.

---

### 2. Controle de chamados Moot

Criar tela de listagem com tabela, filtros e ações.

Colunas da tabela:

- Nº do chamado Moot
- Mês de referência
- Data de abertura
- Data de fechamento
- Data de cobrança
- Solicitante interno
- Setor
- Técnico Moot
- Categoria
- Prioridade
- Descrição resumida
- Horas estimadas
- Horas utilizadas
- Diferença de horas
- Status
- Custo adicional
- Observações internas
- Ações

Filtros obrigatórios:

- Nº do chamado
- Mês de referência
- Status
- Setor
- Técnico Moot
- Categoria
- Prioridade
- Data inicial
- Data final
- Custo adicional

Ações obrigatórias:

- Visualizar
- Criar
- Editar
- Excluir

---

### 3. Cadastro e edição de chamados

Criar formulário para cadastro e edição.

Campos obrigatórios:

- Nº do chamado Moot
- Mês de referência
- Data de abertura
- Data de fechamento
- Data de cobrança
- Solicitante interno
- Setor
- Técnico Moot
- Categoria
- Prioridade
- Descrição resumida
- Horas estimadas
- Horas utilizadas
- Status
- Observações internas

Regras:

- O número do chamado Moot deve ser único.
- Validar campos obrigatórios.
- O sistema não deve criar chamado na plataforma Moot.
- O sistema apenas registra internamente chamados já existentes.

---

### 4. Cadastros auxiliares

Criar CRUD completo para:

- Setores
- Técnicos Moot
- Categorias
- Limite mensal de horas

Cada CRUD deve permitir:

- Listar
- Criar
- Editar
- Excluir
- Ativar/inativar, quando fizer sentido

---

### 5. Relatórios

Criar tela de relatórios com filtros.

Relatórios obrigatórios:

- Chamados por mês
- Horas usadas por mês
- Chamados por setor
- Chamados por categoria
- Chamados por técnico Moot
- Chamados por prioridade
- Chamados com custo adicional
- Chamados em aberto
- Chamados concluídos

Permitir exportação para CSV ou Excel.

---

## Regras de cálculo

### Controle de horas mensais

O contrato possui limite mensal padrão de 20 horas.

Regras:

```txt
horas_usadas_mes = soma das horas utilizadas dos chamados no mês de referência
saldo_mensal = limite_mensal - horas_usadas_mes
horas_excedidas = max(0, horas_usadas_mes - limite_mensal)