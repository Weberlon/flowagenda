# ACTIVE_STATE.md — FlowAgenda (`https://www.flowagenda.online`)
**Data de atualização:** 10/12/2026 | **Proprietário:** Weberlon Braga | **Branch / Commit Publicado:** `main` em `daca7a8`

---

## 1. Regras Operacionais e de Comunicação (Obrigatórias)
1. **Idioma:** 100% Português do Brasil (PT-BR) em todas as respostas, prompts, rotas/interfaces visíveis, rótulos, mensagens e documentação; sem português europeu e sem termos em inglês desnecessários na UI.
2. **Estética Nord Dark Estrita:**
   - Fundo principal: `#2E3440` | Barra de comando: `#242933` | Cards/painéis: `#3B4252` | Hover: `#434C5E` | Bordas: `#4C566A` | Texto: `#ECEFF4` / `#D8DEE9`
   - Destaques: `#88C0D0` (azul ártico), `#A3BE8C` (verde sálvia), `#EBCB8B` (âmbar), `#BF616A` (vermelho).
   - Preservar integralmente scripts jQuery de ajuste estético existentes no front-end.
3. **Execução e Validação:** Sempre validar alterações de código com `npx tsc --noEmit` e `npm run build` (`exit code 0`).
4. **Métrica Obrigatória ao Final de Cada Resposta:** Sempre informar o **progresso estimado do projeto (%)** e o **tempo médio restante** para conclusão da etapa/tarefa.
5. **Monitoramento Proativo de Contexto:** Avaliar o volume de mensagens/contexto da conversa e, antes que haja degradação ou risco de alucinação, sugerir proativamente a abertura de uma nova conversa após salvar o handoff em `ACTIVE_STATE.md`.

---

## 2. O Que Foi Concluído Recentemente (Já em Produção)
- **Cobrança e Webhooks Asaas (P0 + P1):**
  - Fuso horário `America/Sao_Paulo` padronizado em `lib/asaas-subscription.ts` e `lib/asaas.ts`.
  - Suporte a fatura dupla (`setupInvoiceUrl` + `invoiceUrl`) em `components/landing/CheckoutModal.tsx`, preservando redirecionamento direto quando há apenas 1 fatura.
  - Deduplicação persistente em `webhook_eventos_processados` (`instance_name: 'asaas_webhook'`), isolamento de pagamentos `setup_` e proteção integral de `is_founder` em `app/api/webhooks/asaas/route.ts`.
  - Upsells alinhados no checkout: **Profissional Extra (`R$ 20,00/mês`)** e **Módulo Avulso Google Meu Negócio (`R$ 247,00` taxa única nos Tiers 1 e 2)**.
- **Demo Mode Completo e Isolado (`/demo` e `/demo/painel`) + Vitrine Pública (Nord Snow Storm):**
  - `100%` em memória (`lib/demo-painel-data.ts`), zero gravações no Supabase e zero disparos na Evolution API/Asaas.
  - **Modo Claro (Nord Snow Storm)** aplicado exclusivamente na vitrine pública de agendamento (`{slug}.flowagenda.online` / `app/tenant/[slug]`) e na prévia correspondente (`/demo`), com `#ECEFF4`, `#FFFFFF`, `#D8DEE9`, `#5E81AC`, `#A3BE8C`, alertas `#EBCB8B`/`#D08770`, `tabular-nums` e alvos `min-h-[44px]`.
  - **Demo Mode Focado por Nicho (`?nicho=`):** Vitrine editorial ampla em `/demo` com contraste tipográfico (`font-serif` nos títulos + `font-sans` nos dados), `[ SEU LOGO AQUI ]` em `#B45309` com balão coachmark animado, hero 2 colunas com `public/images/nichos/<nicho>.jpg`, 3 cards de serviço com `Selecionar Horário`, CTA `#C25E2E` `Agende Aqui Seu Horário →` até `#agendar`, sincronização em memória (`sessionStorage`) com botão `Ver Este Horário na Agenda do Lojista →`, painel enxuto `/demo/painel` com 3 KPIs, 3 abas numeradas, popover Nord Dark, **card Opção 2** (`#F3EAD8` + `#88C0D0` 3D + botão `#2E3440`/`#ECEFF4`) e **Guia Interativo em 4 Passos (Coachmarks)**.
  - Visual ERP/CRM **Nord Dark** mantido intacto no `/dashboard`, `/demo/painel` e landing page comercial (`/`), com CTA WhatsApp `(31) 98413-9736`.
  - Todos os **8 nichos** disponíveis (`barbearia`, `salao_beleza`, `podologia`, `dentista`, `clinica_estetica`, `psicologia`, `pet_shop`, `estudio_tatuagem`).
  - Todos os **5 modais reais** conectados com `demoMode={true}`: `OdontogramaModal`, `MapaEsteticoModal`, `FichaPodologicaModal`, `ProntuarioPsicoModal` e `PetsManagerModal`.
  - **5 abas completas:** `Agenda de Hoje`, `CRM & Kanban`, `Módulo do Nicho`, `Serviços & Durações` (`[15, 30, 45, 60]` min) e `Secretária IA & Config` (com bloqueio ético de avaliação Google para `psicologia`).
- **Documentação Oficial Consolidada em `docs/`:**
  - `docs/ESTADO_DO_PROJETO.md`
  - `docs/PLANO_DE_NEGOCIOS_E_OFERTA.md`
  - `docs/APRESENTACAO_COMERCIAL_CLIENTE.md`
  - `docs/MINUTA_CONTRATO_SAAS.md`

---

## 3. As 5 Regras Blindadas (NÃO ALTERAR NEM QUEBRAR)
1. `status_pagamento` em `lojistas` mantém `DEFAULT 'pendente'`; `is_founder = true` nasce `'ativo'`, isenção vitalícia, cobrança inicial bloqueada no `/superadmin` e **nunca** rebaixado por `PAYMENT_OVERDUE` ou `SUBSCRIPTION_DELETED` em `/api/webhooks/asaas`.
2. Idempotência por `cpfCnpj` (`GET /v3/customers` antes de `POST /v3/customers`), botão `"Ver / Nova Cobrança"` com `asaas_subscription_id` e `CheckoutModal.tsx` sem seletores duplicados.
3. Em `app/dashboard/layout.tsx`, bloquear acesso operacional **apenas** quando `status_pagamento !== 'ativo' && !is_founder && !isImpersonating`.
4. Todas as rotas `/api/admin/*` protegidas por `verifySuperAdminSession()` retornando `401 Unauthorized` quando não autenticado.
5. `chat_queue` isolada por `remote_jid`.

---

## 4. Pendências Técnicas Imediatas (Próxima Janela — Fase 2)
1. **Gestão de Equipe no `/dashboard` + Trava de Teto (`lib/plan-limits.ts`):** criar/conectar gestão de colaboradores respeitando `tetoBase (1, 3 ou 7) + profissionais_extras` gravados pelo checkout, com CTA para vaga extra (`+ R$ 20,00/mês`) ou upgrade.
2. **Asaas Subcontas (`/v3/accounts`) & Split Automático + Estorno em Corrida de Pix:** validar ponta a ponta quando for habilitar cobrança direta ao cliente final na plataforma.
3. **Worker Healthcheck VPS (Evolution API):** confirmar execução contínua a cada 5 min (`/api/cron/whatsapp-healthcheck`) com contingência e jitter 3–7s.
4. **Harmonização Jurídica da Minuta (`docs/MINUTA_CONTRATO_SAAS.md`):** preencher CNPJ/Razão Social e harmonizar regra de rescisão antecipada (multa 20% / devolução 80% vs. setup integral no período mínimo).
