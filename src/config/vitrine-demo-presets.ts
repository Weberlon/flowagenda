import type { DemoNichoId } from '@/lib/demo-painel-data';
import type { NichoMediaKey } from '@/src/config/nicho-media';

export interface VitrineDorItem {
  id: string;
  numero: string;
  titulo: string;
  descricao: string;
  protocolo: string;
  explicacao: string;
  tempoMedio: string;
  termoBusca: string;
}

export interface VitrineEspecialistaItem {
  nome: string;
  registro: string;
  area: string;
  bio: string;
}

export interface VitrineEditorialPreset {
  nichoId: DemoNichoId;
  mediaKey: NichoMediaKey;
  painelQuery: string;
  iniciais: string;
  nomeEstabelecimento: string;
  subtituloEstabelecimento: string;
  badgeTopo: string;
  heroPilula: string;
  heroTitulo: string;
  heroSubtitulo: string;
  selosConfianca: [string, string, string];
  badgeFotoPrincipal: string;
  especialistaDestaque: string;
  registroDestaque: string;
  labelEstrutura: string;
  labelServicos: string;
  labelPessoa: string;
  placeholderPessoa: string;
  legendasEstrutura: [string, string, string];
  dores: VitrineDorItem[];
  especialistas: [VitrineEspecialistaItem, VitrineEspecialistaItem, VitrineEspecialistaItem];
  categoriasFiltro: string[];
  depoimentos: [
    { nome: string; texto: string; servico: string },
    { nome: string; texto: string; servico: string },
  ];
  faqs: [
    { pergunta: string; resposta: string },
    { pergunta: string; resposta: string },
    { pergunta: string; resposta: string },
    { pergunta: string; resposta: string },
  ];
  horarios: string[];
}

export const VITRINE_EDITORIAL_PRESETS: Record<
  | 'dentista'
  | 'clinica_estetica'
  | 'barbearia'
  | 'pet_shop'
  | 'psicologia'
  | 'podologia'
  | 'estudio_tatuagem'
  | 'salao_beleza',
  VitrineEditorialPreset
> = {
  dentista: {
    nichoId: 'dentista',
    mediaKey: 'odontologia',
    painelQuery: 'odontologia',
    iniciais: 'OA',
    nomeEstabelecimento: 'OdontoCare Savassi',
    subtituloEstabelecimento: 'Resp. Técnico: Dr. Marcos Andrade • CRO-MG 38.412 • Savassi, BH',
    badgeTopo: 'Consultório Digital',
    heroPilula: 'ODONTOLOGIA HUMANIZADA & SEM DOR',
    heroTitulo: 'Seu sorriso cuidado com calma, tecnologia e zero orçamento surpresa.',
    heroSubtitulo:
      'Atendimento acolhedor com anestesia confortável, odontograma digital e valores transparentes em reais antes de iniciar qualquer procedimento.',
    selosConfianca: ['Google 5.0★ (312 avaliações)', 'Anestesia Confortável', 'Valores Transparentes'],
    badgeFotoPrincipal: 'Atendimento 100% Humanizado',
    especialistaDestaque: 'Dr. Marcos Andrade',
    registroDestaque: 'CRO-MG 38.412 • Implantodontia',
    labelEstrutura: 'Clínica & Equipe',
    labelServicos: 'Tratamentos',
    labelPessoa: 'Nome do paciente',
    placeholderPessoa: 'Ex: Marcos Andrade',
    legendasEstrutura: [
      '01. Sala Clínica Moderna e Iluminada',
      '02. Atendimento Humanizado Sem Pressa',
      '03. Biossegurança & Odontograma Digital',
    ],
    dores: [
      {
        id: 'dor_anestesia',
        numero: '01',
        titulo: 'Medo de dor ou trauma de anestesia',
        descricao: 'Receio de sentir desconforto na cadeira ou pressa durante o atendimento.',
        protocolo: 'Avaliação Humanizada & Anestesia Confortável',
        explicacao:
          'Aplicamos anestésico tópico prévio, técnica lenta e combinamos sinais de pausa para você se sentir 100% no controle.',
        tempoMedio: '45 min',
        termoBusca: 'Avaliação',
      },
      {
        id: 'vergonha_sorrir',
        numero: '02',
        titulo: 'Vergonha ao sorrir em fotos ou reuniões',
        descricao: 'Manchas, escurecimento ou pequenas fraturas que tiram sua confiança.',
        protocolo: 'Planejamento Estético & Clareamento Seguro',
        explicacao:
          'Avaliamos a harmonia do sorriso com foco em naturalidade e sensibilidade controlada.',
        tempoMedio: '60 min',
        termoBusca: 'Clareamento',
      },
      {
        id: 'urgencia_dor',
        numero: '03',
        titulo: 'Dor ao mastigar, dente quebrado ou urgência',
        descricao: 'Desconforto agudo que precisa de diagnóstico rápido no mesmo dia.',
        protocolo: 'Alívio Rápido & Diagnóstico Prioritário',
        explicacao:
          'Encaixe dedicado para aliviar a dor imediatamente e preservar a estrutura dental.',
        tempoMedio: '30 min',
        termoBusca: 'Urgência',
      },
      {
        id: 'orcamento_surpresa',
        numero: '04',
        titulo: 'Medo de orçamento surpresa e demora',
        descricao: 'Insegurança sobre quanto vai custar ou quantas sessões serão necessárias.',
        protocolo: 'Plano Transparente Etapa por Etapa',
        explicacao:
          'Você recebe o plano completo em reais antes de aprovar qualquer tratamento.',
        tempoMedio: '45 min',
        termoBusca: 'Limpeza',
      },
    ],
    especialistas: [
      {
        nome: 'Dra. Beatriz Nogueira',
        registro: 'CRO-MG 44.109',
        area: 'Dentística & Estética Dental',
        bio: 'Especialista em clareamento seguro, restaurações estéticas e profilaxia sem sensibilidade.',
      },
      {
        nome: 'Dr. Marcos Andrade',
        registro: 'CRO-MG 38.412',
        area: 'Implantodontia & Prótese',
        bio: 'Mais de 12 anos em reabilitação oral com planejamento digital e atendimento humanizado.',
      },
      {
        nome: 'Dra. Camila Teles',
        registro: 'CRO-MG 41.980',
        area: 'Endodontia Mecanizada',
        bio: 'Tratamento de canal confortável com microscopia e foco em sessão única.',
      },
    ],
    categoriasFiltro: ['Todos', 'Avaliação', 'Limpeza', 'Clareamento'],
    depoimentos: [
      {
        nome: 'Lucas Ferreira',
        texto: 'Tinha pavor de dentista há anos. Fui atendido com calma, sem dor alguma e com tudo explicado antes.',
        servico: 'Avaliação + Profilaxia',
      },
      {
        nome: 'Ana Paula Martins',
        texto: 'Agendei pelo celular com PIN e já saí com o orçamento claro em reais. Experiência impecável.',
        servico: 'Clareamento Dental',
      },
    ],
    faqs: [
      {
        pergunta: 'A consulta de avaliação já inclui orçamento detalhado?',
        resposta: 'Sim. Você recebe o plano de tratamento com valores transparentes em reais antes de iniciar qualquer procedimento.',
      },
      {
        pergunta: 'Como funciona o agendamento com PIN?',
        resposta: 'Ao escolher tratamento e horário, um PIN de 4 dígitos confirma sua reserva em segundos para evitar conflitos.',
      },
      {
        pergunta: 'Vocês atendem urgências no mesmo dia?',
        resposta: 'Sim, reservamos janelas diárias para dor aguda, dente quebrado ou soltura de prótese.',
      },
      {
        pergunta: 'O agendamento demo aparece no painel da clínica?',
        resposta: 'Sim! Ele sincroniza em memória na hora com a Agenda de Hoje e o CRM Kanban em /demo/painel?nicho=odontologia.',
      },
    ],
    horarios: ['09:00', '10:30', '14:00', '15:30', '17:00', '18:30'],
  },
  clinica_estetica: {
    nichoId: 'clinica_estetica',
    mediaKey: 'estetica',
    painelQuery: 'estetica',
    iniciais: 'CE',
    nomeEstabelecimento: 'Clínica Lumière Estética',
    subtituloEstabelecimento: 'Resp. Técnica: Dra. Camila Rocha • CRBM 41.820 • Lourdes, BH',
    badgeTopo: 'Clínica Digital',
    heroPilula: 'ESTÉTICA AVANÇADA & NATURALIDADE',
    heroTitulo: 'Beleza natural, segurança clínica e protocolos pensados para você.',
    heroSubtitulo:
      'Atendimento individualizado com rastreabilidade completa de produtos (lote e validade), valores transparentes e agendamento online em segundos.',
    selosConfianca: ['Google 5.0★ (280 avaliações)', 'Lote & Validade Rastreados', 'Protocolos Naturais'],
    badgeFotoPrincipal: 'Atendimento 100% Humanizado',
    especialistaDestaque: 'Dra. Camila Rocha',
    registroDestaque: 'CRBM 41.820 • Biomedicina Estética',
    labelEstrutura: 'Clínica & Equipe',
    labelServicos: 'Tratamentos',
    labelPessoa: 'Nome da paciente',
    placeholderPessoa: 'Ex: Juliana Mendes',
    legendasEstrutura: [
      '01. Cabine Estética Clean & Iluminada',
      '02. Atendimento Facial Personalizado',
      '03. Protocolos Seguros & Rastreabilidade',
    ],
    dores: [
      {
        id: 'naturalidade',
        numero: '01',
        titulo: 'Receio de resultado artificial ou exagerado',
        descricao: 'Medo de perder suas expressões naturais ou ficar com aspecto artificial.',
        protocolo: 'Harmonização Natural & Bioestimulação Suave',
        explicacao:
          'Trabalhamos com dosagem conservadora, mapa estético individual e revisão programada.',
        tempoMedio: '45 min',
        termoBusca: 'Facial',
      },
      {
        id: 'manchas_flacidez',
        numero: '02',
        titulo: 'Insegurança com manchas, textura ou flacidez',
        descricao: 'Pele sem viço, melasma ou perda de firmeza que incomodam no espelho.',
        protocolo: 'Protocolo Renovação & Firmeza Progressiva',
        explicacao:
          'Combinação segura de ativos clareadores, estímulo de colágeno e cuidados pós-sessão.',
        tempoMedio: '60 min',
        termoBusca: 'Pele',
      },
      {
        id: 'seguranca_produtos',
        numero: '03',
        titulo: 'Dúvida sobre segurança, produtos e intervalo',
        descricao: 'Preocupação com procedência dos insumos e cuidados após a aplicação.',
        protocolo: 'Mapeamento Estético & Rastreabilidade Total',
        explicacao:
          'Registramos marca, lote, validade e geramos resumo de cuidados pós-sessão para você.',
        tempoMedio: '30 min',
        termoBusca: 'Avaliação',
      },
      {
        id: 'transparencia_pacote',
        numero: '04',
        titulo: 'Medo de fechar pacote sem transparência',
        descricao: 'Receio de pressão comercial ou valores pouco claros.',
        protocolo: 'Plano Transparente por Sessão ou Etapa',
        explicacao:
          'Valores claros em reais antes de iniciar, respeitando seu ritmo e orçamento.',
        tempoMedio: '45 min',
        termoBusca: 'Todos',
      },
    ],
    especialistas: [
      {
        nome: 'Dra. Camila Rocha',
        registro: 'CRBM 41.820',
        area: 'Biomedicina Estética',
        bio: 'Especialista em harmonização natural, toxina botulínica e bioestimuladores de colágeno.',
      },
      {
        nome: 'Dra. Fernanda Alves',
        registro: 'CRF 19.304',
        area: 'Farmácia Estética',
        bio: 'Foco em tratamento de manchas, melasma, peelings suaves e rejuvenescimento.',
      },
      {
        nome: 'Juliana Costa',
        registro: 'Esteticista',
        area: 'Corporal & Pós-Operatório',
        bio: 'Protocolos corporais, drenagem linfática e tecnologia não invasiva.',
      },
    ],
    categoriasFiltro: ['Todos', 'Facial', 'Pele', 'Corporal'],
    depoimentos: [
      {
        nome: 'Mariana Ribeiro',
        texto: 'Fui com muito medo de ficar artificial, mas a Dra. Camila explicou cada etapa e o resultado ficou super leve.',
        servico: 'Harmonização Natural',
      },
      {
        nome: 'Patrícia Gomes',
        texto: 'Agendei pelo celular em menos de 1 minuto e recebi todas as orientações pós-sessão no WhatsApp.',
        servico: 'Limpeza de Pele + Peeling',
      },
    ],
    faqs: [
      {
        pergunta: 'Os produtos utilizados têm registro e rastreabilidade?',
        resposta: 'Sim. Registramos marca, lote e validade de cada produto aplicado no seu mapa estético.',
      },
      {
        pergunta: 'Como funciona a validação por PIN?',
        resposta: 'Ao escolher tratamento e horário, um PIN de 4 dígitos confirma sua reserva em segundos.',
      },
      {
        pergunta: 'Recebo orientações de cuidados pós-sessão?',
        resposta: 'Sim! Ao final da sessão geramos um resumo claro com todos os cuidados e data sugerida de retorno.',
      },
      {
        pergunta: 'O agendamento demo aparece no painel da clínica?',
        resposta: 'Sim! Sincroniza na hora com a Agenda de Hoje e o CRM Kanban em /demo/painel?nicho=estetica.',
      },
    ],
    horarios: ['09:30', '10:30', '14:00', '15:30', '17:00', '18:30'],
  },
  barbearia: {
    nichoId: 'barbearia',
    mediaKey: 'barbearia',
    painelQuery: 'barbearia',
    iniciais: 'BN',
    nomeEstabelecimento: 'Barbearia Navalha Nobre',
    subtituloEstabelecimento: 'Mestre Barbeiro: Lucas Silva • Funcionários, BH',
    badgeTopo: 'Agenda Digital',
    heroPilula: 'PONTUALIDADE & CORTE DE PRECISÃO',
    heroTitulo: 'Corte alinhado, zero fila de espera e atendimento no seu horário.',
    heroSubtitulo:
      'Seu estilo, altura de máquina e finalizador ficam salvos na ficha técnica. Agende pelo celular com PIN e chegue direto para a cadeira.',
    selosConfianca: ['Google 5.0★ (410 avaliações)', 'Zero Fila de Espera', 'Ficha de Estilo Salva'],
    badgeFotoPrincipal: 'Atendimento 100% Pontual',
    especialistaDestaque: 'Lucas "Navalha" Silva',
    registroDestaque: 'Visagismo & Degradê Navalhado',
    labelEstrutura: 'Espaço & Equipe',
    labelServicos: 'Serviços',
    labelPessoa: 'Nome do cliente',
    placeholderPessoa: 'Ex: João Silva',
    legendasEstrutura: [
      '01. Bancadas Clássicas & Iluminação Natural',
      '02. Atendimento Pontual Sem Fila',
      '03. Barba Terapia com Toalha Quente',
    ],
    dores: [
      {
        id: 'sem_fila',
        numero: '01',
        titulo: 'Perder horas na fila ou ter horário furado',
        descricao: 'Chegar na barbearia e esperar 40 minutos mesmo tendo combinado horário.',
        protocolo: 'Horário Reservado com PIN & Lembrete',
        explicacao:
          'Seu horário é bloqueado exclusivamente para você com lembrete automático antes.',
        tempoMedio: '45 min',
        termoBusca: 'Corte',
      },
      {
        id: 'caimento',
        numero: '02',
        titulo: 'Corte que perde o caimento rápido',
        descricao: 'Degradê mal conectado ou corte que não combina com o formato do rosto.',
        protocolo: 'Visagismo & Corte Estruturado',
        explicacao:
          'Analisamos redemoinhos e caimento natural para o corte durar semanas alinhado.',
        tempoMedio: '45 min',
        termoBusca: 'Degradê',
      },
      {
        id: 'irritacao',
        numero: '03',
        titulo: 'Irritação ou vermelhidão pós-navalha',
        descricao: 'Pele sensível no pescoço e bochechas após fazer a barba.',
        protocolo: 'Barba Terapia com Toalha Quente',
        explicacao:
          'Preparação térmica, lâmina descartável nova e pós-barba calmante.',
        tempoMedio: '30 min',
        termoBusca: 'Barba',
      },
      {
        id: 'repetir_estilo',
        numero: '04',
        titulo: 'Ter que repetir sempre o estilo do corte',
        descricao: 'Explicar toda vez qual pente e acabamento você prefere.',
        protocolo: 'Ficha Técnica Salva para Todas as Visitas',
        explicacao:
          'Altura de máquina, acabamento e pomada ficam anotados no seu histórico.',
        tempoMedio: '60 min',
        termoBusca: 'Combo',
      },
    ],
    especialistas: [
      {
        nome: 'Lucas "Navalha" Silva',
        registro: 'Barbeiro Sênior',
        area: 'Degradê Navalhado & Visagismo',
        bio: 'Especialista em fade limpo, acabamento preciso e corte social moderno.',
      },
      {
        nome: 'Matheus Oliveira',
        registro: 'Barbeiro Terapeuta',
        area: 'Barba Terapia & Tesoura',
        bio: 'Toalha quente, alinhamento de barba e cortes médios/longos na tesoura.',
      },
      {
        nome: 'Gabriel Costa',
        registro: 'Barbeiro',
        area: 'Manutenção Quinzenal',
        bio: 'Agilidade e precisão para quem mantém o visual sempre alinhado.',
      },
    ],
    categoriasFiltro: ['Todos', 'Corte', 'Barba', 'Combo'],
    depoimentos: [
      {
        nome: 'Thiago Almeida',
        texto: 'Zero fila de espera! Agendo pelo celular com PIN, chego na hora e já sento na cadeira.',
        servico: 'Corte + Barba',
      },
      {
        nome: 'Bruno Henrique',
        texto: 'A barba com toalha quente acabou com a irritação no pescoço. Atendimento nota 10.',
        servico: 'Barba Terapia',
      },
    ],
    faqs: [
      {
        pergunta: 'Preciso esperar na fila se agendar online?',
        resposta: 'Não. Seu horário fica reservado exclusivamente para você após a confirmação com o PIN.',
      },
      {
        pergunta: 'Vocês anotam a altura da máquina que eu uso?',
        resposta: 'Sim! Sua ficha técnica guarda altura de pente, acabamento e finalizador preferido.',
      },
      {
        pergunta: 'Posso remarcar se surgir um imprevisto?',
        resposta: 'Sim, basta avisar com antecedência pelo WhatsApp.',
      },
      {
        pergunta: 'O agendamento demo aparece no painel da barbearia?',
        resposta: 'Sim! Sincroniza na hora com a Agenda de Hoje e o CRM Kanban em /demo/painel?nicho=barbearia.',
      },
    ],
    horarios: ['09:30', '10:30', '14:00', '15:30', '17:00', '19:00'],
  },
  pet_shop: {
    nichoId: 'pet_shop',
    mediaKey: 'petshop',
    painelQuery: 'petshop',
    iniciais: 'PA',
    nomeEstabelecimento: 'Pet Care Aconchego',
    subtituloEstabelecimento: 'Groomer Resp.: Carla Mendes • Pampulha, BH',
    badgeTopo: 'Banho & Tosa Digital',
    heroPilula: 'MANEJO PACIENTE & ZERO ESTRESSE',
    heroTitulo: 'Banho e tosa sem estresse, manejo paciente e cuidado real com seu pet.',
    heroSubtitulo:
      'Ficha individual com temperamento, alergias e padrão de tosa salvos, além de agendamento online com PIN e aviso assim que seu pet ficar pronto.',
    selosConfianca: ['Google 5.0★ (340 avaliações)', 'Manejo Paciente', 'Produtos Hipoalergênicos'],
    badgeFotoPrincipal: 'Carinho em Cada Etapa',
    especialistaDestaque: 'Carla Mendes',
    registroDestaque: 'Groomer Sênior • Tosa na Tesoura',
    labelEstrutura: 'Espaço & Equipe',
    labelServicos: 'Banho & Tosa',
    labelPessoa: 'Nome do tutor',
    placeholderPessoa: 'Ex: Patrícia Vieira',
    legendasEstrutura: [
      '01. Área de Banho & Tosa Clara e Segura',
      '02. Manejo Gentil & Secagem Silenciosa',
      '03. Produtos Hipoalergênicos & Conforto',
    ],
    dores: [
      {
        id: 'sem_estresse',
        numero: '01',
        titulo: 'Medo do pet ficar ansioso ou assustado',
        descricao: 'Receio de soprador barulhento ou pressa durante o banho.',
        protocolo: 'Manejo Paciente & Secagem Silenciosa',
        explicacao:
          'Respeitamos o ritmo do animal com temperatura morna, pausas e zero contenção agressiva.',
        tempoMedio: '60 min',
        termoBusca: 'Banho',
      },
      {
        id: 'alergia_pele',
        numero: '02',
        titulo: 'Receio de alergia ou irritação na pele',
        descricao: 'Pets com pele sensível que reagem a shampoos com perfume forte.',
        protocolo: 'Linha Hipoalergênica & Ficha de Alertas',
        explicacao:
          'Alergias e restrições ficam destacadas em alerta no topo da ficha do seu pet.',
        tempoMedio: '60 min',
        termoBusca: 'Hidratação',
      },
      {
        id: 'horario_pronto',
        numero: '03',
        titulo: 'Dificuldade de saber quando o pet fica pronto',
        descricao: 'Ficar sem retorno ou esperar horas na recepção.',
        protocolo: 'Horário Marcado & Aviso ao Tutor',
        explicacao:
          'Agendamento com PIN e resumo pós-banho enviado para você.',
        tempoMedio: '90 min',
        termoBusca: 'Combo',
      },
      {
        id: 'nos_pelagem',
        numero: '04',
        titulo: 'Pelos embaraçados e falta de orientação',
        descricao: 'Dúvida sobre escovação em casa e intervalo ideal de retorno.',
        protocolo: 'Desembolo Cuidadoso & Ciclo Preventivo',
        explicacao:
          'Registramos o padrão de tosa e orientamos o melhor intervalo (7, 15 ou 30 dias).',
        tempoMedio: '60 min',
        termoBusca: 'Tosa',
      },
    ],
    especialistas: [
      {
        nome: 'Carla Mendes',
        registro: 'Groomer Sênior',
        area: 'Tosa na Tesoura & Raças Médias',
        bio: 'Especialista em cães de pelo longo, manejo gentil e acabamento natural.',
      },
      {
        nome: 'Rafael Souza',
        registro: 'Banhista Terapêutico',
        area: 'Peles Sensíveis & Hidratação',
        bio: 'Foco em banhos hipoalergênicos e secagem de baixo ruído.',
      },
      {
        nome: 'Juliana Lima',
        registro: 'Especialista Felino',
        area: 'Gatos & Filhotes',
        bio: 'Ambiente calmo dedicado à primeira experiência de filhotes e felinos.',
      },
    ],
    categoriasFiltro: ['Todos', 'Banho', 'Tosa', 'Hidratação'],
    depoimentos: [
      {
        nome: 'Patrícia Vieira (tutora do Thor)',
        texto: 'Meu cachorro morria de medo de soprador. Aqui ele entra abanando o rabo e volta cheiroso sem estresse.',
        servico: 'Banho + Secagem Silenciosa',
      },
      {
        nome: 'Eduardo Naves (tutor da Mel)',
        texto: 'Agendo pelo celular com PIN, deixo no horário certinho e recebo o resumo de como ela se comportou.',
        servico: 'Banho & Tosa na Tesoura',
      },
    ],
    faqs: [
      {
        pergunta: 'Posso informar alergias ou medos do meu pet antes?',
        resposta: 'Sim. As observações de manejo e alergias ficam destacadas na ficha do pet para toda a equipe.',
      },
      {
        pergunta: 'Como funciona a confirmação por PIN?',
        resposta: 'Ao escolher serviço e horário, um PIN de 4 dígitos confirma sua reserva em segundos.',
      },
      {
        pergunta: 'Vocês avisam quando o pet estiver pronto?',
        resposta: 'Sim! Enviamos o resumo pós-banho com o comportamento do pet e horário de retirada.',
      },
      {
        pergunta: 'O agendamento demo aparece no painel do pet shop?',
        resposta: 'Sim! Sincroniza na hora com a Agenda de Hoje e o CRM Kanban em /demo/painel?nicho=petshop.',
      },
    ],
    horarios: ['09:00', '10:30', '13:30', '15:00', '16:30', '18:00'],
  },
  psicologia: {
    nichoId: 'psicologia',
    mediaKey: 'psicologia',
    painelQuery: 'psicologia',
    iniciais: 'EC',
    nomeEstabelecimento: 'Espaço Clareza Psicologia',
    subtituloEstabelecimento: 'Resp. Técnica: Dra. Helena Duarte • CRP 04/48210 • Centro, BH',
    badgeTopo: 'Consultório Digital',
    heroPilula: 'SIGILO ÉTICO (CFP) & LGPD',
    heroTitulo: 'Escuta qualificada, acolhimento ético e clareza para o seu cuidado.',
    heroSubtitulo:
      'Atendimento psicológico presencial ou por teleatendimento com horário reservado, sigilo absoluto de prontuário e agendamento simples por PIN.',
    selosConfianca: ['Sigilo CFP & LGPD', 'Presencial & Online', 'Lembrete Neutro'],
    badgeFotoPrincipal: 'Ambiente Reservado & Ético',
    especialistaDestaque: 'Dra. Helena Duarte',
    registroDestaque: 'CRP 04/48210 • TCC',
    labelEstrutura: 'Espaço & Equipe',
    labelServicos: 'Sessões',
    labelPessoa: 'Seu nome',
    placeholderPessoa: 'Ex: Mariana Costa',
    legendasEstrutura: [
      '01. Consultório Sereno com Luz Natural',
      '02. Atendimento Presencial ou Teleatendimento',
      '03. Privacidade & Sigilo Profissional',
    ],
    dores: [
      {
        id: 'sobrecarga',
        numero: '01',
        titulo: 'Sobrecarga emocional ou ansiedade',
        descricao: 'Sensação de esgotamento, dificuldade para dormir ou lidar com pressões.',
        protocolo: 'Psicoterapia Individual (Presencial ou Online)',
        explicacao:
          'Escuta qualificada em ambiente seguro para organizar demandas e construir estratégias práticas.',
        tempoMedio: '50 min',
        termoBusca: 'Individual',
      },
      {
        id: 'primeira_sessao',
        numero: '02',
        titulo: 'Dúvida sobre a primeira sessão e sigilo',
        descricao: 'Insegurança sobre o que falar no primeiro encontro e como seus dados são protegidos.',
        protocolo: 'Sessão Inicial de Acolhimento',
        explicacao:
          'Explicação clara sobre sigilo profissional (CFP), frequência e combinados sem pressão.',
        tempoMedio: '50 min',
        termoBusca: 'Acolhimento',
      },
      {
        id: 'horario_estavel',
        numero: '03',
        titulo: 'Busca por horário fixo presencial ou online',
        descricao: 'Necessidade de previsibilidade semanal para conciliar com trabalho e rotina.',
        protocolo: 'Acompanhamento Semanal com Horário Fixo',
        explicacao:
          'Reserva recorrente garantida com lembrete administrativo neutro, sem exposição clínica.',
        tempoMedio: '50 min',
        termoBusca: 'Online',
      },
      {
        id: 'clareza_valores',
        numero: '04',
        titulo: 'Insegurança sobre valores e formato',
        descricao: 'Desejo de saber duração, modalidade e investimento antes de agendar.',
        protocolo: 'Transparência de Duração & Modalidade',
        explicacao:
          'Informações objetivas antes do agendamento para você decidir com tranquilidade.',
        tempoMedio: '50 min',
        termoBusca: 'Todos',
      },
    ],
    especialistas: [
      {
        nome: 'Dra. Helena Duarte',
        registro: 'CRP 04/48210',
        area: 'Terapia Cognitivo-Comportamental',
        bio: 'Atuação em ansiedade, estresse ocupacional e regulação emocional.',
      },
      {
        nome: 'Dr. André Vasconcelos',
        registro: 'CRP 04/51904',
        area: 'Psicanálise Clínica',
        bio: 'Atendimento a adultos, transições de vida e autoconhecimento.',
      },
      {
        nome: 'Dra. Sofia Alencar',
        registro: 'CRP 04/46332',
        area: 'Psicologia Sistêmica',
        bio: 'Relações familiares, jovens adultos e teleatendimento estruturado.',
      },
    ],
    categoriasFiltro: ['Todos', 'Presencial', 'Online'],
    depoimentos: [
      {
        nome: 'Paciente Verificado',
        texto: 'Agendamento discreto, pontualidade nas sessões online e ambiente muito acolhedor.',
        servico: 'Teleatendimento Individual',
      },
      {
        nome: 'Paciente Verificado',
        texto: 'A clareza sobre como funciona a primeira sessão me deu segurança para começar.',
        servico: 'Sessão de Acolhimento',
      },
    ],
    faqs: [
      {
        pergunta: 'Como funciona o sigilo das sessões e do prontuário?',
        resposta: 'Todo atendimento segue o Código de Ética do Psicólogo (CFP) e a LGPD. Lembretes são neutros e nunca expõem conteúdo clínico.',
      },
      {
        pergunta: 'Como é a primeira sessão?',
        resposta: 'É um espaço de acolhimento para compreender sua demanda, alinhar modalidade e responder dúvidas.',
      },
      {
        pergunta: 'Posso alternar entre presencial e online?',
        resposta: 'Sim, conforme combinado previamente com o(a) profissional.',
      },
      {
        pergunta: 'O agendamento demo aparece no painel do consultório?',
        resposta: 'Sim! Sincroniza na hora com a Agenda de Hoje e o CRM Kanban em /demo/painel?nicho=psicologia.',
      },
    ],
    horarios: ['09:00', '10:30', '14:00', '15:30', '17:00', '18:30'],
  },
  podologia: {
    nichoId: 'podologia',
    mediaKey: 'podologia',
    painelQuery: 'podologia',
    iniciais: 'PC',
    nomeEstabelecimento: 'Podologia Bem-Estar',
    subtituloEstabelecimento: 'Resp. Técnica: Dra. Patrícia Lemos • Gutierrez, BH',
    badgeTopo: 'Clínica Digital',
    heroPilula: 'BIOSSEGURANÇA & ALÍVIO IMEDIATO',
    heroTitulo: 'Alívio imediato, biossegurança rigorosa e cuidado para caminhar sem dor.',
    heroSubtitulo:
      'Atendimento podológico humanizado com instrumental esterilizado em autoclave, alertas clínicos destacados na ficha e agendamento com PIN.',
    selosConfianca: ['Google 5.0★ (295 avaliações)', 'Autoclave & Descartáveis', 'Cuidado Pés Diabéticos'],
    badgeFotoPrincipal: 'Biossegurança 100% Garantida',
    especialistaDestaque: 'Dra. Patrícia Lemos',
    registroDestaque: 'Podologia Clínica & Preventiva',
    labelEstrutura: 'Clínica & Equipe',
    labelServicos: 'Cuidados',
    labelPessoa: 'Nome do paciente',
    placeholderPessoa: 'Ex: Sônia Carvalho',
    legendasEstrutura: [
      '01. Sala Podológica Limpa e Moderna',
      '02. Atendimento Delicado Sem Trauma',
      '03. Central de Esterilização em Autoclave',
    ],
    dores: [
      {
        id: 'dor_pisar',
        numero: '01',
        titulo: 'Dor ao pisar, calo ou unha encravada',
        descricao: 'Incômodo agudo que impede de calçar sapatos fechados ou caminhar bem.',
        protocolo: 'Podoprofilaxia & Desencravamento Sem Trauma',
        explicacao:
          'Alívio imediato com instrumental estéril e técnica delicada.',
        tempoMedio: '45 min',
        termoBusca: 'Unha',
      },
      {
        id: 'esterilizacao',
        numero: '02',
        titulo: 'Preocupação com esterilização e higiene',
        descricao: 'Receio quanto à limpeza dos alicates e materiais utilizados.',
        protocolo: 'Biossegurança Rigorosa & Autoclave',
        explicacao:
          'Materiais embalados individualmente e descartáveis abertos na sua frente.',
        tempoMedio: '45 min',
        termoBusca: 'Podoprofilaxia',
      },
      {
        id: 'pes_sensiveis',
        numero: '03',
        titulo: 'Cuidado preventivo para pés sensíveis',
        descricao: 'Necessidade de acompanhamento seguro para pés diabéticos ou sensíveis.',
        protocolo: 'Acompanhamento Preventivo & Alertas Clínicos',
        explicacao:
          'Fatores de atenção destacados na ficha e ciclo de retorno programado.',
        tempoMedio: '45 min',
        termoBusca: 'Diabético',
      },
      {
        id: 'recuperacao',
        numero: '04',
        titulo: 'Dúvida sobre recuperação e cuidados em casa',
        descricao: 'Saber como higienizar, hidratar e qual calçado usar após a sessão.',
        protocolo: 'Orientações Domiciliares & Resumo Claro',
        explicacao:
          'Geramos um resumo prático pós-atendimento com todos os cuidados.',
        tempoMedio: '30 min',
        termoBusca: 'Todos',
      },
    ],
    especialistas: [
      {
        nome: 'Dra. Patrícia Lemos',
        registro: 'Podóloga Clínica',
        area: 'Pés Sensíveis & Diabéticos',
        bio: 'Especialista em podoprofilaxia preventiva, calosidades e cuidado seguro.',
      },
      {
        nome: 'Dr. Marcelo Ribeiro',
        registro: 'Podólogo',
        area: 'Onicocriptose & Órteses',
        bio: 'Desencravamento indolor e correção ungueal com órteses modernas.',
      },
      {
        nome: 'Camila Teixeira',
        registro: 'Podóloga',
        area: 'Laserterapia & Hidratação',
        bio: 'Recuperação ungueal e prevenção de fissuras plantares.',
      },
    ],
    categoriasFiltro: ['Todos', 'Podoprofilaxia', 'Unha', 'Órtese'],
    depoimentos: [
      {
        nome: 'Sônia Carvalho',
        texto: 'Cheguei sem conseguir calçar o sapato por causa da unha encravada. Saí andando sem dor no mesmo dia.',
        servico: 'Desencravamento + Curativo',
      },
      {
        nome: 'José Roberto',
        texto: 'Sou diabético e precisava de confiança. Tudo esterilizado em autoclave e ficha super organizada.',
        servico: 'Podoprofilaxia Preventiva',
      },
    ],
    faqs: [
      {
        pergunta: 'Os materiais são esterilizados em autoclave?',
        resposta: 'Sim. Todo instrumental metálico passa por autoclave com embalagem individual aberta na sua presença.',
      },
      {
        pergunta: 'Atendem pacientes diabéticos ou com pés sensíveis?',
        resposta: 'Sim, com protocolo preventivo específico e alertas clínicos destacados na ficha.',
      },
      {
        pergunta: 'Qual a frequência ideal de manutenção?',
        resposta: 'Em geral entre 21 e 30 dias, conforme avaliação do especialista.',
      },
      {
        pergunta: 'O agendamento demo aparece no painel da clínica?',
        resposta: 'Sim! Sincroniza na hora com a Agenda de Hoje e o CRM Kanban em /demo/painel?nicho=podologia.',
      },
    ],
    horarios: ['09:00', '10:30', '14:00', '15:30', '17:00', '18:00'],
  },
  estudio_tatuagem: {
    nichoId: 'estudio_tatuagem',
    mediaKey: 'tatuagem',
    painelQuery: 'estudio_tatuagem',
    iniciais: 'BL',
    nomeEstabelecimento: 'BlackLine Tattoo Studio',
    subtituloEstabelecimento: 'Artista Resp.: Kauã Ribeiro • Fine Line & Blackwork • Savassi, BH',
    badgeTopo: 'Estúdio Digital',
    heroPilula: 'ARTE AUTORAL & BIOSSEGURANÇA',
    heroTitulo: 'Traço fino, arte exclusiva e biossegurança rigorosa em cada sessão.',
    heroSubtitulo:
      'Estúdio iluminado com materiais 100% descartáveis, orçamento claro antes da sessão e agendamento online com PIN em segundos.',
    selosConfianca: ['Google 5.0★ (390 avaliações)', 'Agulhas 100% Descartáveis', 'Arte Exclusiva'],
    badgeFotoPrincipal: 'Biossegurança 100% Garantida',
    especialistaDestaque: 'Kauã Ribeiro',
    registroDestaque: 'Fine Line & Blackwork',
    labelEstrutura: 'Estúdio & Artistas',
    labelServicos: 'Sessões',
    labelPessoa: 'Seu nome',
    placeholderPessoa: 'Ex: Rafael Costa',
    legendasEstrutura: [
      '01. Estúdio Iluminado & Bancadas Estéreis',
      '02. Criação de Arte Personalizada',
      '03. Cartuchos e Insumos 100% Descartáveis',
    ],
    dores: [
      {
        id: 'traco_fino',
        numero: '01',
        titulo: 'Medo do traço estourar ou falhar',
        descricao: 'Receio de tatuagem fina perder definição com o tempo.',
        protocolo: 'Fine Line de Alta Precisão & Retoque Guiado',
        explicacao:
          'Trabalhamos com agulhas de precisão, pigmentos certificados e orientação completa de cicatrização.',
        tempoMedio: '90 min',
        termoBusca: 'Fine Line',
      },
      {
        id: 'biosseguranca_tattoo',
        numero: '02',
        titulo: 'Preocupação com higiene e esterilização',
        descricao: 'Insegurança sobre descartáveis, bancada e registro dos pigmentos.',
        protocolo: 'Protocolo Hospitalar & Descartáveis Lacrados',
        explicacao:
          'Todos os cartuchos e biqueiras são abertos na sua frente antes do início da sessão.',
        tempoMedio: '60 min',
        termoBusca: 'Sessão',
      },
      {
        id: 'arte_exclusiva',
        numero: '03',
        titulo: 'Dúvida sobre tamanho, local e desenho',
        descricao: 'Não saber como a arte vai se encaixar na anatomia do corpo.',
        protocolo: 'Consultoria de Posicionamento & Decalque',
        explicacao:
          'Testamos o decalque na pele em diferentes tamanhos até você aprovar 100%.',
        tempoMedio: '45 min',
        termoBusca: 'Consultoria',
      },
      {
        id: 'orcamento_tattoo',
        numero: '04',
        titulo: 'Falta de clareza no valor da sessão',
        descricao: 'Demora para receber orçamento ou valores pouco transparentes.',
        protocolo: 'Orçamento Claro Antes de Agendar',
        explicacao:
          'Valores em reais definidos por tamanho e complexidade antes da reserva.',
        tempoMedio: '60 min',
        termoBusca: 'Todos',
      },
    ],
    especialistas: [
      {
        nome: 'Kauã Ribeiro',
        registro: 'Tatuador Sênior',
        area: 'Fine Line & Blackwork',
        bio: 'Especialista em traços delicados, botânica e composições autorais.',
      },
      {
        nome: 'Marina Lopes',
        registro: 'Tatuadora',
        area: 'Microrealismo & Delicate',
        bio: 'Foco em peças minimalistas, escritas e sombreamento suave.',
      },
      {
        nome: 'Diego Martins',
        registro: 'Tatuador',
        area: 'Old School & Neo Tradicional',
        bio: 'Cores sólidas, linhas marcantes e fechamentos autorais.',
      },
    ],
    categoriasFiltro: ['Todos', 'Fine Line', 'Sessão', 'Consultoria'],
    depoimentos: [
      {
        nome: 'Gabrielly Souza',
        texto: 'Estúdio super limpo, claro e acolhedor. Meu fine line ficou perfeito e cicatrizou muito rápido.',
        servico: 'Tatuagem Fine Line',
      },
      {
        nome: 'Pedro Henrique',
        texto: 'Agendei com PIN, testamos o decalque com calma e o resultado superou todas as expectativas.',
        servico: 'Sessão Blackwork',
      },
    ],
    faqs: [
      {
        pergunta: 'Os materiais são realmente descartáveis?',
        resposta: 'Sim. Agulhas, cartuchos, biqueiras e luvas são 100% descartáveis e abertos na sua frente.',
      },
      {
        pergunta: 'Posso ajustar o desenho no dia da sessão?',
        resposta: 'Sim, fazemos ajustes de tamanho e posicionamento no decalque antes de começar.',
      },
      {
        pergunta: 'Vocês orientam sobre os cuidados pós-tatuagem?',
        resposta: 'Sim, você recebe todas as instruções de higienização e cicatrização.',
      },
      {
        pergunta: 'O agendamento demo aparece no painel do estúdio?',
        resposta: 'Sim! Sincroniza na hora com a Agenda de Hoje e o CRM Kanban em /demo/painel?nicho=estudio_tatuagem.',
      },
    ],
    horarios: ['10:00', '12:00', '14:30', '16:30', '18:30'],
  },
  salao_beleza: {
    nichoId: 'salao_beleza',
    mediaKey: 'salao_beleza',
    painelQuery: 'salao_beleza',
    iniciais: 'SB',
    nomeEstabelecimento: 'Studio Belle Femme',
    subtituloEstabelecimento: 'Hair & Visagismo: Camila Souza • Lourdes, BH',
    badgeTopo: 'Salão Digital',
    heroPilula: 'CABELOS SAUDÁVEIS & VISAGISMO',
    heroTitulo: 'Corte, cor e tratamento capilar com horário marcado e zero espera.',
    heroSubtitulo:
      'Sua fórmula de coloração, finalizador preferido e histórico de fios ficam salvos na ficha técnica. Agende pelo celular com PIN em segundos.',
    selosConfianca: ['Google 5.0★ (360 avaliações)', 'Fórmula de Cor Salva', 'Horário Pontual'],
    badgeFotoPrincipal: 'Atendimento 100% Personalizado',
    especialistaDestaque: 'Camila Souza',
    registroDestaque: 'Hair Stylist & Visagismo',
    labelEstrutura: 'Salão & Equipe',
    labelServicos: 'Serviços',
    labelPessoa: 'Nome da cliente',
    placeholderPessoa: 'Ex: Camila Souza',
    legendasEstrutura: [
      '01. Salão Iluminado & Lavatórios Confortáveis',
      '02. Coloração & Mechas Personalizadas',
      '03. Tratamentos Capilares & Finalização',
    ],
    dores: [
      {
        id: 'cor_manchada',
        numero: '01',
        titulo: 'Medo de errar o tom ou danificar os fios',
        descricao: 'Receio de ressecamento ou coloração diferente do esperado.',
        protocolo: 'Diagnóstico Capilar & Fórmula Salva',
        explicacao:
          'Registramos sua fórmula exata de coloração e oxidação na ficha para manter o resultado perfeito.',
        tempoMedio: '90 min',
        termoBusca: 'Mechas',
      },
      {
        id: 'corte_caimento',
        numero: '02',
        titulo: 'Corte que não valoriza o formato do rosto',
        descricao: 'Dificuldade de manter o caimento no dia a dia após lavar em casa.',
        protocolo: 'Corte Visagista & Finalização Guiada',
        explicacao:
          'Planejamos o corte para a textura natural do seu cabelo e ensinamos a finalização.',
        tempoMedio: '60 min',
        termoBusca: 'Corte',
      },
      {
        id: 'atraso_salao',
        numero: '03',
        titulo: 'Atrasos longos e falta de transparência',
        descricao: 'Passar a tarde inteira no salão sem previsão de término.',
        protocolo: 'Agenda Pontual com PIN & Duração Clara',
        explicacao:
          'Horário reservado exclusivamente para você com lembrete automático antes.',
        tempoMedio: '60 min',
        termoBusca: 'Escova',
      },
      {
        id: 'manutencao_fios',
        numero: '04',
        titulo: 'Dúvida sobre quando retornar para hidratar',
        descricao: 'Não saber o intervalo ideal entre cronograma capilar e retoque.',
        protocolo: 'Ciclo de Retorno & Resumo Pós-Atendimento',
        explicacao:
          'Indicamos o ciclo ideal de manutenção e enviamos o resumo para você.',
        tempoMedio: '45 min',
        termoBusca: 'Todos',
      },
    ],
    especialistas: [
      {
        nome: 'Camila Souza',
        registro: 'Hair Stylist',
        area: 'Visagismo & Mechas',
        bio: 'Especialista em loiros saudáveis, iluminados naturais e corte estruturado.',
      },
      {
        nome: 'Larissa Ribeiro',
        registro: 'Colorista',
        area: 'Colorimetria & Terapia Capilar',
        bio: 'Foco em saúde do couro cabeludo, reconstrução e brilho duradouro.',
      },
      {
        nome: 'Amanda Costa',
        registro: 'Designer',
        area: 'Escova, Penteados & Sobrancelhas',
        bio: 'Finalização impecável para o dia a dia e eventos especiais.',
      },
    ],
    categoriasFiltro: ['Todos', 'Corte', 'Escova', 'Mechas'],
    depoimentos: [
      {
        nome: 'Renata Oliveira',
        texto: 'Meu cabelo nunca ficou tão saudável depois das mechas. Atendimento pontual e sem pressa.',
        servico: 'Mechas + Tratamento',
      },
      {
        nome: 'Juliana Martins',
        texto: 'Adoro que já têm minha fórmula de cor anotada e agendo pelo celular em segundos.',
        servico: 'Coloração + Escova',
      },
    ],
    faqs: [
      {
        pergunta: 'Vocês fazem teste de mecha antes de clarear?',
        resposta: 'Sim, sempre avaliamos a saúde e elasticidade do fio antes de qualquer química.',
      },
      {
        pergunta: 'Como funciona a confirmação por PIN?',
        resposta: 'Ao escolher serviço e horário, um PIN de 4 dígitos confirma sua reserva em segundos.',
      },
      {
        pergunta: 'Minha fórmula de coloração fica salva?',
        resposta: 'Sim! Fica registrada na sua ficha técnica para todas as próximas visitas.',
      },
      {
        pergunta: 'O agendamento demo aparece no painel do salão?',
        resposta: 'Sim! Sincroniza na hora com a Agenda de Hoje e o CRM Kanban em /demo/painel?nicho=salao_beleza.',
      },
    ],
    horarios: ['09:30', '11:00', '14:00', '15:30', '17:00', '18:30'],
  },
};
