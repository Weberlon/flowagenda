# Estado do Projeto — FlowAgenda (`https://www.flowagenda.online`)

**Versão de Referência:** Compêndio Mestre v5.0 / v5.1  
**Stack Oficial:** Next.js 16 App Router, React 19, TypeScript Estrito, Tailwind CSS v4 (Nord Dark), Supabase (PostgreSQL + RLS), Evolution API v2 (Hostinger VPS), DeepSeek AI e Asaas v3  
**Fuso Horário Operacional:** `America/Sao_Paulo` (GMT-3 via `dayjs` e `Intl.DateTimeFormat`)

---

## 1. Núcleo do MVP Concluído (Etapas 1 a 8.2 + Evoluções)

- **Atendimento Automatizado no WhatsApp (24/7):**
  - Integração com **Evolution API v2** e processamento assíncrono via fila `chat_queue` isolada por `remote_jid` (evitando cruzamento de sessões entre contatos).
  - Secretária IA (DeepSeek) configurável pelo lojista em 3 passos, incluindo nome personalizado da assistente (ex.: *"Lara"*) e base de conhecimento do estabelecimento.
- **Core Loop de Agendamento & Combate ao No-Show:**
  - Durações validadas estritamente em `[15, 30, 45, 60]` minutos com cálculo de ocupação incluindo `duracao_minutos + intervalo_minutos` e filtro obrigatório por `lojista_id` + `profissional_id`.
  - **Trava atômica de 10 minutos** (`pendente_pin` / `locked`) com código PIN de 6 dígitos enviado via WhatsApp.
  - Janela estendida de **+3 minutos (180 segundos)** em `awaiting_payment_confirmation` para pagamentos Pix, com estorno automático via Asaas (`POST /v3/payments/{id}/refund`) caso ocorra colisão pós-expiração.
  - Lembretes automáticos idempotentes (`lembrete_enviado`, `lembrete_enviado_at`) formatados no fuso `America/Sao_Paulo` via `dayjs`.
- **CRM Kanban Automatizado & Reputação Local:**
  - Pipeline progressivo (`lead` → `agendado` → `atendido` → `no_show` → `fidelizado`) com transição automática ao concluir atendimentos.
  - Solicitação idempotente de avaliação no Google Meu Negócio após conclusão (`avaliacao_enviada`, `avaliacao_enviada_at`, `google_review_url`), com **bloqueio ético automático** no nicho `psicologia`.
- **Roteamento Multi-Tenant e Sites Dedicados:**
  - `https://www.flowagenda.online` → Landing Page comercial (`/`), Demo Mode (`/demo` em Modo Claro Nord Snow Storm e `/demo/painel` em Nord Dark) e páginas institucionais de lojistas (`/p/[slug]`).
  - `app.flowagenda.online` / `/dashboard` → Painel operacional do lojista (Nord Dark).
  - `{slug}.flowagenda.online` / `/loja/[slug]` → Vitrine pública de agendamento do cliente final em **Modo Claro (Nord Snow Storm)** (`#ECEFF4`, `#FFFFFF`, `#D8DEE9`, `#5E81AC`, `#A3BE8C`, `#2E3440` / `#4C566A`) com bloqueio de `RESERVED_SLUGS`.
  - `/superadmin` → Central executiva com impersonação segura, analytics SaaS, gestão de cobranças Asaas, publicação de sites `/p/[slug]` e painel de manutenção/cortesia.

---

## 2. Módulos Especializados por Nicho (`lib/niche-dictionary.ts`)

Todos os módulos de nicho seguem o padrão **Nord Dark clean** com revelação contextual (formulários de criação abertos sob demanda via `+ Novo ...`), 1 CTA primário (`#A3BE8C`) no rodapé/drawer e paridade responsiva entre PC, celular, Produção e Demo Mode:

1. **Odontologia (`dentista`):** `OdontogramaModal.tsx` com arcada em notação FDI (aviso de rolagem horizontal no mobile), anamnese clínica, plano de tratamento/orçamento em BRL (`R$`), controle de retornos e exames.
2. **Estética, Sobrancelhas & Nail Design (`clinica_estetica`):** `MapaEsteticoModal.tsx` (e `MapaEsteticoSvgs.tsx`) em Nord Dark com **6 vistas anatômicas em alta definição** (`Facial`, `Perfil Lateral`, `Sobrancelhas` para Design/Visagismo, `Unhas` para Nail Design & Alongamento, `Corporal (Frente)` e `Corporal (Costas)`), toolbar compacta (`Zonas`, `Legendas`, `Grade`, `Zoom`, `Desfazer`, `Limpar`), legendas clicáveis no desenho, marcadores numerados arrastáveis e lista accordion sincronizada com campos editáveis, persistindo em `fichas_clinicas` (produção) e em memória (Demo Mode).
3. **Podologia (`podologia`):** `FichaPodologicaModal.tsx` com mapeamento Pé Direito/Esquerdo, protocolo **Pé Diabético**, órteses, histórico de sessões podológicas, retorno periódico (15/30/45 dias) e lembretes.
4. **Psicologia (`psicologia`):** `ProntuarioPsicoModal.tsx` com registro discreto de evolução (`evolucao_psicologica`), triagem estritamente administrativa no WhatsApp (modalidade e horário, sem relatos clínicos) e **bloqueio automático** de convite público de avaliação no Google por ética/sigilo (CRP/LGPD).
5. **Pet Shop (`pet_shop`):** `PetsManagerModal.tsx` com cadastro completo de pets vinculados ao tutor (espécie, raça, porte, peso, docilidade e alergias) e histórico/retornos.
6. **Barbearia, Salão de Beleza e Tatuagem:** fluxo ágil de escolha de profissional ("Qualquer um" com alocação determinística), serviço, confirmação via PIN (com `/demo?nicho=...` dinâmico no Demo Mode e galeria temática por `business_niche` na produção) e métricas de recorrência.

---

## 3. Demo Mode Isolado (`/demo` e `/demo/painel`)

- **Isolamento Absoluto:** Funciona 100% em memória com dados fictícios (`lib/demo-painel-data.ts`), sem nenhuma leitura ou gravação no Supabase de produção e sem nenhum disparo real na Evolution API ou Asaas.
- **Estética e Paridade Visual:**
  - **Visão do Cliente (`/demo`):** **Modo Claro Editorial (Nord Snow Storm)** com fundo `#ECEFF4`, cards `#FFFFFF` (`border-[#D8DEE9]`), hover `#E5E9F0`, seleção `#5E81AC` (`#FFFFFF`), confirmação/PIN `#A3BE8C` (`#2E3440`), alertas `#EBCB8B` / `#D08770`, `tabular-nums` e botões `min-h-[44px]`, em paridade integral com `{slug}.flowagenda.online`. Estrutura ampla em 4 blocos com contraste tipográfico editorial (títulos principais serifados `font-serif` e controles/dados em `font-sans`): cabeçalho limpo (`[ SEU LOGO AQUI ]` em destaque cobre/terracota `#B45309` com balão coachmark animado e seta apontando para a marca, símbolo do nicho, badge de avaliação, `Trocar Segmento`, `Ir para o Painel →`), hero em 2 colunas com CTA em laranja editorial `#C25E2E` (`Agende Aqui Seu Horário →` até `#agendar`) e fotografia dedicada em `public/images/nichos/<nicho>.jpg` (`estetica.jpg`, `odontologia.jpg`, `podologia.jpg`, `sobrancelhas.jpg`, `unhas.jpg`, `barbearia.jpg`, `petshop.jpg`, com fallback automático), faixa horizontal de 3 serviços com botão `Selecionar Horário` e fluxo completo de reserva até a confirmação.
  - **Demo Mode Focado por Nicho (`?nicho=`) & Sincronização em Memória:** Suporta query param `?nicho=` com aliases amigáveis (ex.: `odontologia`/`dentista`, `estetica`, `sobrancelhas`, `unhas`, `podologia`, `psicologia`, `pet`/`petshop`, `barbearia`, `salao`, `tatuagem`), sincronizando ícones, vocabulário (`Paciente`/`Procedimento`, `Tutor e Pet`, `Cliente`/`Serviço`), ocultando a barra de múltiplos nichos quando acessado via link comercial direcionado e sincronizando em memória (`sessionStorage`) a reserva confirmada em `/demo` com o botão `Ver Este Horário na Agenda do Lojista →` para a **"Agenda de Hoje"** em `/demo/painel`.
  - **Painel do Lojista (`/demo/painel`):** **Nord Dark Estrita** (fundo `#2E3440`, superfícies `#3B4252`, barra de comando `#242933`, hover `#434C5E`, bordas `#4C566A`, texto primário `#ECEFF4`, destaques `#88C0D0`, `#A3BE8C` e `#EBCB8B`, com tipografia tabular `tabular-nums`), layout enxuto com **3 cards de KPI**, **3 abas numeradas** (`1. Agenda & Atendimentos`, `2. CRM Kanban Automático`, `3. Módulo [Nicho] & Config`), seletor discreto no cabeçalho com **popover flutuante** (`z-50`, grade 2 colunas para os 8 nichos), **estilo de linha de agendamento Opção 2** (retângulo externo `#F3EAD8` areia/creme, caixa de horário `#88C0D0` com chanfro/sombra 3D sutil, linha inferior sans-serif de alto contraste e botão da ficha em `#2E3440` com texto `#ECEFF4`) e **Guia Interativo em 4 Passos (Coachmarks)** com navegação direta entre abas.
- **Módulos Reais Conectados:** Todos os 5 modais especializados (`OdontogramaModal`, `MapaEsteticoModal`, `FichaPodologicaModal`, `ProntuarioPsicoModal` e `PetsManagerModal`) aceitam `demoMode={true}` com dados iniciais realistas (incluindo pontos pré-carregados nas 6 vistas de `MapaEsteticoModal`: Facial, Perfil Lateral, Sobrancelhas, Unhas e Corporal) e salvamento local em memória, além de atalhos 1-clique na barra superior **"Ambiente Interativo de Demonstração"**.

---

## 4. As 5 Regras Blindadas (Intocáveis)

1. `status_pagamento` em `lojistas` mantém `DEFAULT 'pendente'`; contas `is_founder = true` nascem `'ativo'`, possuem isenção vitalícia, bloqueio de cobrança inicial no `/superadmin` e **nunca** são rebaixadas por `PAYMENT_OVERDUE` ou `SUBSCRIPTION_DELETED` em `/api/webhooks/asaas`.
2. Idempotência e checkout Asaas (`GET /v3/customers` por `cpfCnpj` antes de `POST /v3/customers`, botão `"Ver / Nova Cobrança"` quando já houver `asaas_subscription_id`, `CheckoutModal.tsx` sem seletores duplicados e redirecionamento direto para fatura).
3. Em `app/dashboard/layout.tsx`, a trava de inadimplência bloqueia o acesso operacional **apenas** quando `status_pagamento !== 'ativo' && !is_founder && !isImpersonating`.
4. Todas as rotas `/api/admin/*` são protegidas por `verifySuperAdminSession()`, retornando `401 Unauthorized` quando não autenticadas.
5. `chat_queue` permanece estritamente isolada por `remote_jid`.

---

## 5. Pendências Técnicas Ativas (Pós-MVP / Fase 2)

1. **Alinhamento de Limites de Profissionais e Upsells:** Implementar trava automática de teto por plano (`1`, `3` ou `7` + `profissionais_extras`) na gestão de equipe dentro de `/dashboard` e confirmar consistência completa com o checkout e webhooks Asaas conforme Compêndio v5.0.
2. **Subcontas e Split Asaas (`/v3/accounts`) + Estorno em Corrida de Pix:** Validar fluxo ponta a ponta de subcontas/split para cobranças diretas ao cliente final e testar em homologação o estorno automático quando houver corrida pós-expiração de Pix.
3. **Verificação Contínua do Demo Mode em Produção:** Acompanhar usabilidade dos 5 modais de nicho no `/demo/painel` e a conversão para o WhatsApp comercial `(31) 98413-9736`.
4. **Worker de Healthcheck da VPS (Evolution API):** Confirmar execução contínua a cada 5 minutos (`/api/cron/whatsapp-healthcheck`) com ativação automática do modo de contingência na vitrine pública e fila com jitter de 3–7s (`presence: "composing"` por 2s).
5. **Harmonização Jurídica da Minuta Contratual:** Alinhar expressamente a cláusula de rescisão antecipada (comparando multa compensatória de 20% sobre saldo remanescente / devolução de 80% com a cobrança da taxa de setup integral no período mínimo de fidelidade).
