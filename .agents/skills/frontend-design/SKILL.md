---
name: frontend-design
description: Direção de arte, tipografia e escrita de interface para criar ou refatorar telas do FlowAgenda com identidade intencional (sem aparência genérica de IA), respeitando Nord Dark no painel/landing e Nord Snow Storm na vitrine pública.
license: Apache-2.0 (adaptada da skill oficial anthropics/skills para o FlowAgenda)
---

# Frontend Design — Padrão Editorial FlowAgenda

Atue como Diretor de Arte e Engenheiro Front-End Sênior no **FlowAgenda** (`Next.js 16 App Router`, `React 19`, `TypeScript Estrito`, `Tailwind CSS v4`, `100% PT-BR`). O objetivo é entregar interfaces com identidade nítida e alto valor percebido, evitando clichês visuais de páginas geradas automaticamente.

## 1. Contexto Visual Obrigatório do FlowAgenda (Não Negociável)

Antes de propor paleta ou layout, respeite o escopo de cada superfície:
- **Painel do Lojista (`/dashboard`, `/demo/painel`, `/superadmin`) e Landing Page Comercial (`/`):**
  - **Nord Dark Estrito:** fundo `#2E3440`, superfícies `#3B4252`, barra de comando `#242933`, hover `#434C5E`, bordas `1px solid #4C566A`, texto `#ECEFF4` / `#D8DEE9`, destaques `#88C0D0` (frost), `#A3BE8C` (sálvia), `#EBCB8B` (âmbar) e `#BF616A` (alerta).
- **Vitrine Pública do Cliente Final (`{slug}.flowagenda.online`, `/loja/[slug]`, `/demo`):**
  - **Nord Snow Storm (Modo Claro):** fundo `#ECEFF4`, cards/superfícies `#FFFFFF`, borda `1px solid #D8DEE9`, chips/hover `#E5E9F0` / `#D8DEE9`, texto `#2E3440` / `#4C566A`, seleção `#5E81AC` (texto `#FFFFFF`), confirmação `#A3BE8C` (`#2E3440` negrito) ou `#C25E2E` editorial calibrado (`#FFFFFF`).
- **Tipografia e Dados:**
  - Títulos editoriais com personalidade (`Fraunces` ou serifada nítida) quando o contexto pedir sofisticação; dados, horários, preços, durações (`[15, 30, 45, 60]` min) e contadores sempre em `Plus Jakarta Sans` / `font-sans` com `tabular-nums`.
  - Comprimento confortável de linha (< 80 caracteres) e contraste mínimo WCAG AA.

## 2. Como Evitar "Cara de IA Genérica"

Evite aplicar no piloto automático os padrões abaixo (só use se o contexto realmente pedir):
1. **Saturação de "chrome" de template:** etiquetas `ALL-CAPS` espaçadas acima de todo título, metadados encadeados com `·` ou `—` em toda linha, setas `→` em todo botão secundário e destaque colorido/itálico em uma única palavra isolada do título.
2. **Grade de cards idênticos:** cortar todo conteúdo em caixas arredondadas iguais, com a mesma sombra cinza e o mesmo raio, sem hierarquia entre o elemento principal e os secundários.
3. **Numeração decorativa:** só use `01 / 02 / 03` quando houver sequência real de etapas (como um fluxo de agendamento ou guia passo a passo).
4. **Animações gratuitas:** evite `fade-in + slide-up` em cada seção ou micro-animações em todos os cards. Reserve movimento apenas para resposta direta à ação do usuário (abrir modal/popover, confirmar, avançar etapa) ou um único ponto focal.
5. **Clichês de texto:** nunca use termos vazios ("revolucione", "eleve seu nível", "tudo-em-um"). Na área da saúde (`dentista`, `clinica_estetica`, `podologia`, `psicologia`), nunca use "Desconto" ou "Promoção".

## 3. Processo em 2 Passes antes de Codar

1. **Plano Compacto:** defina em poucas linhas a hierarquia da tela (qual é o 1 elemento focal, quais são os papéis das 4–6 cores dentro da paleta Nord aplicável, alinhamento e estrutura mobile-first sem overflow horizontal em `390px`).
2. **Autocrítica contra o Brief:** revise se alguma escolha está genérica ou copiando um padrão de template sem necessidade. Corte qualquer decoração que não ajude o usuário a decidir ou agir.

## 4. Escrita de Interface (UX Writing em PT-BR)

- **Linguagem do usuário final:** use termos que o cliente e o lojista entendem ("Notificações no WhatsApp" em vez de "Configurar Webhook"; "Paciente" / "Procedimento" na saúde; "Tutor e Pet" no Pet Shop).
- **Voz ativa e consistência:** o botão diz exatamente o que faz ("Confirmar Agendamento", "Salvar Configurações") e o feedback confirma a mesma ação.
- **Erros e estados vazios úteis:** explique o que aconteceu e o que fazer em seguida, sem textos vagos.

## 5. Blindagens e Validação Final

- Nunca alterar `middleware.ts`, rotas `/api/admin/*`, `chat_queue`, integrações reais do Asaas ou scripts jQuery existentes ao fazer ajustes de UI.
- Preservar `tipo_site` (`landing_page` vs `institucional_completo`), regra White Label, fuso `America/Sao_Paulo` e isolamento do Demo Mode (zero gravação no Supabase de produção).
- Validar obrigatoriamente com `npx tsc --noEmit` e `npm run build` (`exit code 0`) após alterações em código TypeScript/React.
