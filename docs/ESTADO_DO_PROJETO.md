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
  - **Sistema Estético Unificado (Opção 2 — Pêssego / Damasco Suave com Gradação Editorial):** Tokens centralizados e configuráveis em `lib/theme-opcao2.ts` (`OPCAO2_TOKENS`, `OPCAO2_CLASSES`) com carregamento global de `Fraunces` (títulos principais) + `Plus Jakarta Sans` (`tabular-nums` nos dados/controles) em `app/layout.tsx`, aplicado continuamente em toda a Landing Page (`/` do Hero até Como Funciona, Motor, Nichos, Marca Própria, Depoimentos, Planos Essencial/Profissional/Autoridade, FAQ, CTA Final, CheckoutModal e Rodapé, com preservação integral da animação de calendário em `HeroInteractiveMockup.tsx`), `/demo`, `/p/[slug]`, `/demo/painel` e `/dashboard` (superfícies grafite/ardósia `from-[#2E3440] to-[#262C37]`, CTAs em degradê pêssego/damasco `#FCE9D8 → #F4D3B8` com borda `#D99B72` e texto `#2E3440`).
  - **Visão do Cliente (`/demo`):** **Modo Claro Editorial (Nord Snow Storm)** com fundo `#ECEFF4`, cards `#FFFFFF` (`border-[#D8DEE9]`), tipografia `Fraunces` + `Plus Jakarta Sans` (`tabular-nums`), CTA principal em degradê pêssego/damasco (`#FCE9D8 → #F4D3B8`), espaço `[ SEU LOGO AQUI ]` em `#B45309` com balão coachmark animado, hero em 2 colunas com fotografia dedicada em `public/images/nichos/<nicho>.jpg`, 3 cards horizontais de serviço e fluxo `#agendar` até confirmação.
  - **Demo Mode Focado por Nicho (`?nicho=`) & Sincronização em Memória:** Suporta query param `?nicho=` com aliases amigáveis, sincronizando ícones, vocabulário (`Paciente`/`Procedimento`, `Tutor e Pet`, `Cliente`/`Serviço`), ocultando a barra de múltiplos nichos em links comerciais direcionados e sincronizando em memória (`sessionStorage`) a reserva confirmada em `/demo` (`Ver Este Horário na Agenda do Lojista →`) para a **"Agenda de Hoje"** em `/demo/painel`.
  - **Painel do Lojista (`/demo/painel`) & Módulos Clínicos (Opção 2):** Gradação grafite/ardósia (`from-[#2E3440] to-[#262C37]`, sem preto chapado), **3 cards de KPI**, **Hero Navigation de 3 cards flutuantes retangulares** (`PILAR 01 • OPERAÇÃO`, `PILAR 02 • FUNIL IA`, `PILAR 03 • PRONTUÁRIO`, com filete `#FCE9D8 → #D99B72 → #88C0D0` no ativo e trilho horizontal `whitespace-nowrap` no mobile `390px`), seletor discreto no cabeçalho com **popover flutuante** (`z-50`), **estilo de linha de agendamento Opção 2** (`#FBF2E8 → #F3EAD8` + `#88C0D0` 3D + botão `#2E3440`/`#ECEFF4`), **CRM Kanban unificado em 4 colunas** em degradê pêssego/areia (`#FBF2E8 → #F3EAD8` com cards `#FFFDF9`), **Aba 3 (`Módulo [Nicho] & Config`)** integralmente alinhada à Opção 2, **Mapa Estético (`MapaEsteticoModal.tsx`)** completo na Opção 2 (abas de vista em degradê pêssego, toolbar harmonizada, painel direito `#FBF2E8 → #F3EAD8` com cards `#FFFDF9`, selos de status contrastados, Observações Gerais & Histórico, `Salvar no Prontuário` e `Imprimir / PDF`), demais **modais especializados** (`OdontogramaModal`, `FichaPodologicaModal`, `ProntuarioPsicoModal`, `PetsManagerModal`) com abas/CTAs alinhados à Opção 2 e **Guia Interativo em 4 Passos (Coachmarks)** responsivo.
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


---

### Atualização — Módulo de Estética (`MapaEsteticoModal.tsx` e `types/niche.ts`)
- Adicionados status `Planejado` e `Retorno previsto` ao mapeamento estético.
- Incluída rastreabilidade por ponto/sessão: **Produto/Marca**, **Lote**, **Validade**, **Retorno/Manutenção (dias)**, **Intercorrência/Sensibilidade** e **Orientação Pós-Sessão**.
- Implementado gerador de **"Resumo para a Cliente"** copiável para revisão humana e envio via WhatsApp, mantendo funcionamento em memória no `/demo/painel?nicho=estetica` e persistência em `fichas_clinicas` no painel autenticado.

### Atualização — Módulo Pet Shop (`PetsManagerModal.tsx`)
- Adicionados **Perfil de Temperamento & Manejo**, **Observação Prática de Manejo**, **Alergias/Restrições** (destacadas como alerta), **Padrão de Tosa & Acabamento**, **Pelagem/Pele na Sessão**, **Ciclo de Retorno (7/15/30/45 dias)**, **Data Prevista de Retorno** e **Lembrete Preventivo (Vacina/Vermífugo)**.
- Implementado gerador de **"Resumo para o Tutor"** copiável para revisão humana e envio via WhatsApp, mantendo compatibilidade total com `pets.alergias_observacoes` no Supabase e funcionamento em memória no `/demo/painel?nicho=petshop`.

### Atualização — Módulo Barbearia & Beleza (`BarbeariaBelezaModal.tsx`)
- Criado o componente `BarbeariaBelezaModal.tsx` na estética Opção 2 (`Fraunces` + `Plus Jakarta Sans` `tabular-nums`, `whitespace-nowrap`), com **Referência Técnica do Serviço**, **Acabamento** (`Navalha`, `Shaver`, `Tesoura`, `Natural`), **Finalizador Preferido**, **Sensibilidade**, **Preferência de Atendimento**, **Ciclo de Retorno Ideal (7/15/21/30 dias)**, **Data Prevista** e histórico de sessões.
- Implementado gerador de **"Resumo para o Cliente"** copiável para revisão humana e envio via WhatsApp, com suporte a `demoMode` em memória e persistência em `fichas_clinicas` (`tipo_ficha: 'barbearia_beleza'`) com isolamento por `lojista_id`.

### Atualização — Módulo Psicologia (`ProntuarioPsicoModal.tsx`)
- Adicionados **Modalidade** (`Online / Teleatendimento`, `Presencial`), **Frequência Combinada** (`Semanal`, `Quinzenal`, `Mensal`, `Pontual`), **Status da Sessão** (`Realizada`, `Falta justificada`, `Falta sem aviso`, `Remarcada`), **Duração (min)**, **Horário Fixo / Próxima Sessão** e **Contato de Emergência**.
- Implementado gerador de **"Lembrete de Sessão"** administrativo neutro (sem conteúdo clínico, em conformidade com CFP/LGPD), copiável para revisão humana antes do envio via WhatsApp, mantendo funcionamento em memória no `/demo/painel?nicho=psicologia` e persistência em `evolucao_psicologica` com RLS.

### Atualização — Módulo Podologia & Clínicas/Terapias (`FichaPodologicaModal.tsx`)
- Adicionados **Alertas Clínicos & Fatores de Atenção** (`Pé diabético / atenção redobrada`, `Sensibilidade / dor local`, `Uso de anticoagulante`, `Alergia a produto/curativo`, `Sem restrições relatadas`), **Status do Tratamento** (`Em acompanhamento`, `Curativo / revisão`, `Manutenção preventiva`, `Alta / concluído`) e **Data Prevista de Retorno**.
- Implementado gerador de **"Resumo para o Paciente"** copiável para revisão humana antes do envio via WhatsApp, mantendo funcionamento em memória no `/demo/painel?nicho=podologia` e persistência em `fichas_clinicas` com RLS — concluindo a padronização dos nichos.

### Atualização — Vitrine de Estética Demo (`/demo?nicho=estetica`)
- Criado o componente `components/demo/VitrineEsteticaDemo.tsx` na estética Opção 2 (`Fraunces` + `Plus Jakarta Sans` `tabular-nums`), com Hero usando `/images/nichos/estetica.jpg`, matriz interativa de 4 dores reais, equipe de especialistas, catálogo transparente, agendamento em memória com PIN sincronizado com `/demo/painel?nicho=estetica`, depoimentos e FAQ.
- Rota `/p/[slug]` preservada intacta.

### Atualização — Vitrine Odontológica Demo (`/demo?nicho=odontologia`)
- Criado o componente `components/demo/VitrineOdontologiaDemo.tsx` na estética Opção 2 (`Fraunces` + `Plus Jakarta Sans` `tabular-nums`), com Hero usando `/images/nichos/odontologia.jpg`, matriz interativa de 4 dores reais, corpo clínico com CRO, catálogo transparente, agendamento em memória com PIN sincronizado com `/demo/painel?nicho=odontologia`, depoimentos e FAQ.
- Rota `/p/[slug]` preservada intacta.

### Atualização — Vitrine de Barbearia Demo (`/demo?nicho=barbearia`)
- Criado o componente `components/demo/VitrineBarbeariaDemo.tsx` na estética Opção 2 (`Fraunces` + `Plus Jakarta Sans` `tabular-nums`), com Hero usando `/images/nichos/barbearia.jpg`, matriz interativa de 4 dores reais, equipe de barbeiros, catálogo transparente, agendamento em memória com PIN sincronizado com `/demo/painel?nicho=barbearia`, depoimentos e FAQ.
- Rota `/p/[slug]` preservada intacta.

### Atualização — Vitrine Pet Shop Demo (`/demo?nicho=petshop`)
- Criado o componente `components/demo/VitrinePetShopDemo.tsx` na estética Opção 2 (`Fraunces` + `Plus Jakarta Sans` `tabular-nums`), com Hero usando `/images/nichos/petshop.jpg`, matriz interativa de 4 dores reais do tutor, equipe especializada, catálogo transparente, agendamento em memória com PIN sincronizado com `/demo/painel?nicho=petshop`, depoimentos e FAQ.
- Rota `/p/[slug]` preservada intacta.

### Atualização — Vitrine Psicologia Demo (`/demo?nicho=psicologia`)
- Criado o componente `components/demo/VitrinePsicologiaDemo.tsx` na estética Opção 2 (`Fraunces` + `Plus Jakarta Sans` `tabular-nums`), com tom sóbrio e ético (CFP/LGPD), matriz interativa de 4 cenários, profissionais com CRP, modalidades Presencial/Online, agendamento em memória com PIN sincronizado com `/demo/painel?nicho=psicologia` e FAQ.
- Rota `/p/[slug]` preservada intacta.

### Atualização — Vitrine Podologia Demo (`/demo?nicho=podologia`)
- Criado o componente `components/demo/VitrinePodologiaDemo.tsx` na estética Opção 2 (`Fraunces` + `Plus Jakarta Sans` `tabular-nums`), com Hero usando `/images/nichos/podologia.jpg`, matriz interativa de 4 dores reais, equipe e biossegurança, catálogo transparente em BRL, agendamento em memória com PIN sincronizado com `/demo/painel?nicho=podologia`, depoimentos e FAQ.
- Rota `/p/[slug]` preservada intacta.

### Atualização — Curadoria Fotográfica Editorial Demo (`src/config/nicho-media.ts` + `DemoImage.tsx`)
- Aplicada direção de arte quente e acolhedora (Opção 2) com URLs reais do Unsplash em `src/config/nicho-media.ts`, `DemoImage` com `object-cover` / `object-top` nos retratos, `loading="eager"` no Hero, `loading="lazy"` nas demais seções e fallback `onError` em degradê `#FCE9D8` -> `#F4D3B8`.
- Rota `/p/[slug]` preservada intacta.

### Atualização — Arquitetura Editorial Premium Completa nas Vitrines Demo (`/demo?nicho=...`)
- Elevadas todas as 6 vitrines demo (`odontologia`, `estetica`, `barbearia`, `petshop`, `psicologia`, `podologia`) ao padrão editorial completo em `VitrineEditorialPremiumDemo.tsx` + `src/config/vitrine-demo-presets.ts`: barra de controle de alto contraste (`#241F1C`), cabeçalho institucional com iniciais e selo Google 5.0★, Hero 12 cols com card flutuante, matriz interativa de 4 dores + banner dinâmico de Protocolo Recomendado, galeria assimétrica de 3 fotos (`estrutura`), 3 cards de especialistas com retratos (`object-top`), catálogo com filtros, agendamento com PIN em memória, depoimentos 5.0★ (2 colunas) e FAQ acordeão (4 perguntas).
- Rota `/p/[slug]` preservada intacta.

### Atualização — Motor de Temas (5 Presets) & Módulo Vitrines no `/superadmin`
- Criado `src/config/vitrine-themes.ts` com 5 presets (`damasco-editorial`, `salvia-organico`, `grafite-ambar`, `marinho-clinico`, `caramelo-acolhedor`) e `resolveNichoMedia` em `src/config/nicho-media.ts` com suporte a `set-a`, `set-b`, `set-c` e URL própria.
- Criada a rota `/superadmin/vitrines` + API `/api/superadmin/vitrine-config` (protegida por `verifySuperAdminSession()`) para configurar preset, conjunto de fotos e manchete por tenant em `lojistas.configuracoes.vitrine_config`.
- Integrado o carregamento de `vitrine_config` em `/p/[slug]` com fallback seguro para `damasco-editorial`.

### Atualização — Expansão de Vitrines, Gerador Comercial & Navegação Guiada
- **Vitrines & Marca (`/superadmin/vitrines`):** expandido para **8 presets de cores** (`lavanda-serena`, `terracota-oliva`, `rosa-champanhe` adicionados), **6 conjuntos de fotos (`set-a` a `set-f`)**, **Upload de Logo da Empresa** e **Modo Prévia (Sem Banco)** com visualização ao vivo.
- **Central de Documentos (`/superadmin/gerador-documentos`):** painel enxuto com caixas flutuantes para gerar **Contratos SaaS** (variações por nicho, plano, ciclo e Membro Fundador com CNPJ `64.227.464/0001-18`), **Planos de Negócios** e **Fluxo de Abordagem**.
- **Navegação Guiada (`hooks/useGuidedTour.ts` + `GuidedTourPopover.tsx`):** exibição automática apenas no primeiro acesso por aba e tenant (`localStorage`), checkbox **"Não mostrar automaticamente ao abrir esta aba"** e botão pill **"Navegação guiada"** para reativar ou ocultar manualmente na estética Opção 2.

### Atualização — Roteamento Wildcard `*.flowagenda.online` -> `/p/[slug]`
- Atualizado `middleware.ts` para ignorar subdomínios reservados (`www`, `api`, `evolution`, `n8n`, `localhost`, `vercel.app`) e realizar rewrite interno transparente de `https://[slug].flowagenda.online/` para `/p/[slug]`, preservando todas as regras de sessão e impersonation.

### Auditoria Local — Animação Hero CSS & 5 Presets
- Confirmados localmente os 5 presets (`damasco-editorial`, `salvia-organico`, `grafite-ambar`, `marinho-clinico`, `caramelo-acolhedor`) em `src/config/vitrine-themes.ts`, coleções em `src/config/nicho-media.ts` e persistência em `/superadmin/vitrines`.
- Adicionada animação CSS pura/GPU `.flow-hero-photo` em `app/globals.css` (`flowHeroPhotoEnter` 700ms + `flowHeroPhotoKenBurns` 6.5s `infinite`, pausa no `:hover` e `prefers-reduced-motion: reduce`), aplicada automaticamente em `DemoImage.tsx` quando `priority` está ativo.

### Atualização — Gerador de Links de Demo no `/superadmin`
- Criado `src/components/superadmin/DemoLinkGenerator.tsx` e integrado em `/superadmin/vitrines`, permitindo gerar URLs `/demo?nicho=...&tema=...` e enviar em 1 clique via WhatsApp (`wa.me/55...`) ou E-mail (`mailto:`), além de copiar link e mensagem.

### Atualização — Padronização das Caixas dos Pilares (`/demo/painel`)
- Aplicado gradiente translúcido Pêssego/Damasco (`rgba(252,233,216,0.13)` -> `rgba(244,211,184,0.05)`) com borda sutil e `backdrop-blur-sm` nas caixas dos pilares em todos os nichos, destacando o pilar ativo com `rgba(252,233,216,0.24)` -> `rgba(244,211,184,0.11)` e borda `#F4D3B8`.

### Diagnóstico de Estabilidade & Integridade (Frontend + Módulos Novos)
- **Íntegro:** 8 presets em `src/config/vitrine-themes.ts` (incluindo os 5 base), `NICHO_MEDIA` / `resolveNichoMedia` com fallback `DemoImage`, animação `.flow-hero-photo` (`transform`/`opacity`, `overflow-hidden`, `prefers-reduced-motion`), caixas dos pilares com gradiente pêssego/damasco transparente em todos os nichos, `useGuidedTour` + `GuidedTourPopover`, e `DemoLinkGenerator` no `/superadmin/vitrines`.
- **Blindagens preservadas:** `/api/admin/*`, `chat_queue`, integrações reais Asaas e scripts jQuery intactos; `middleware.ts` apenas com rewrite `[slug].flowagenda.online` -> `/p/[slug]` aprovado.

### Atualização — Etapa 1/3: Estrutura de Banco & RLS (Migração e Anexos)
- Criada a migration `supabase/migrations/20261221143000_import_batches_and_patient_attachments.sql` com as tabelas `import_batches` e `patient_attachments`, índices por `tenant_id`, políticas RLS estritas (`lojistas.user_id = auth.uid()`) e instruções para o bucket privado `clinical-attachments` (acesso via URL assinada).

### Atualização — Etapa 2/3: Importação CSV e Anexos Clínicos
- Criado `src/components/import/CsvMigrationWizard.tsx` + `/api/import/clientes` (modos `/superadmin` e lojista, 3 passos, detecção `;`/`,`, `UTF-8`/`Latin-1`, dry-run, regra `ignorar`/`atualizar`/`mesclar`, gravação em `import_batches` e exportação `erros.csv` sanitizada contra CSV injection).
- Criado `src/components/crm/PatientAttachmentsSection.tsx` + `/api/attachments` gravando em `patient_attachments` e bucket privado `clinical-attachments` com URLs assinadas.

### Atualização — Etapa 3/3: Promessas, Planos e Bloco de Migração (`PricingTiers.tsx`)
- Adicionado o bloco **"Já usa outro sistema? Traga sua base sem perder nada"** na Landing Page destacando CSV com prévia, anexos/histórico na ficha e migração assistida.
- Atualizados os planos em `PricingTiers.tsx`: **Essencial** (CSV auto-serviço), **Profissional** (CSV + anexos/histórico na ficha) e **Autoridade** (migração assistida).
