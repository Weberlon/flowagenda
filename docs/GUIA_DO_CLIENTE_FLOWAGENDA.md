# Guia Completo do Cliente — FlowAgenda
**Plataforma:** `https://www.flowagenda.online` | **CNPJ:** `64.227.464/0001-18`

---

## 1. Visão Geral (O que o FlowAgenda faz pelo seu negócio)
O **FlowAgenda** transforma o seu WhatsApp e a sua vitrine online em uma **recepção digital 24 horas**:
- **Vitrine Pública Exclusiva (`seuslug.flowagenda.online`):** seus clientes escolhem serviço, profissional e horário em menos de 30 segundos.
- **Confirmação por PIN (Anti-Furo):** evita agendamentos falsos ou duplicados com trava provisória de 10 minutos.
- **Lembretes Automáticos no WhatsApp:** reduz faltas enviando lembrete antes do horário marcado.
- **Painel de Gestão & CRM Kanban:** acompanhe a **Agenda de Hoje**, mova clientes pelo funil e acesse o **Módulo do seu Nicho** (Odontograma, Mapa Estético, Ficha Pet, Prontuário Psico, Podologia ou Barbearia/Beleza).
- **Avaliações 5★ no Google:** após o atendimento, o sistema convida o cliente satisfeito a avaliar sua empresa no Google.

---

## 2. Fluxo Visual de Funcionamento

```mermaid
flowchart LR
  A["Cliente acessa sua Vitrine"] --> B["Escolhe Serviço + Profissional + Horário"]
  B --> C["Recebe PIN de Confirmação"]
  C --> D["Horário Confirmado na Agenda"]
  D --> E["Lembrete Automático no WhatsApp"]
  E --> F["Atendimento + Ficha do Nicho"]
  F --> G["Convite de Avaliação 5★ no Google"]
```

---

## 3. Passo a Passo de Uso no Painel

### Passo 1 — Acessar o Painel e Configurar Serviços
1. Acesse `https://www.flowagenda.online/login` com seu e-mail e senha.
2. No menu lateral, clique em **Serviços** e cadastre os procedimentos com duração (`15`, `30`, `45` ou `60` min) e valor em reais.

### Passo 2 — Cadastrar sua Equipe
1. Acesse **Equipe** no menu lateral.
2. Adicione os profissionais respeitando o limite do seu plano (com opção de contratar vaga extra a qualquer momento).

### Passo 3 — Acompanhar a Agenda de Hoje e o CRM Kanban
1. Na tela inicial (**Agenda & Métricas**), veja os atendimentos do dia, faturamento e taxa de ocupação.
2. Use o **CRM Kanban** para acompanhar leads, confirmados, em atendimento e concluídos.

### Passo 4 — Usar a Ficha Especializada do seu Nicho
- **Odontologia:** Odontograma Digital + orçamento.
- **Estética:** Mapa Estético com rastreabilidade (marca, lote, validade) e **Resumo para a Cliente**.
- **Pet Shop:** Ficha do Pet com manejo, alergias, padrão de tosa e **Resumo para o Tutor**.
- **Barbearia & Beleza:** Ficha técnica de corte/cor, finalizador e ciclo de retorno.
- **Psicologia:** Prontuário sigiloso (CFP/LGPD) e **Lembrete Neutro de Sessão**.
- **Podologia:** Mapa podal, alertas clínicos (ex.: pé diabético) e **Resumo para o Paciente**.

### Passo 5 — Trazer sua Base Atual (Importação CSV)
1. Use o **Assistente de Migração CSV** para subir sua planilha de clientes com prévia (*dry-run*) antes de gravar, evitando duplicados.
