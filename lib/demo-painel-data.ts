import { getNicheDictionary, type NicheDictionary } from '@/lib/niche-dictionary';
import type { Pet } from '@/types/niche';
import type { OdontogramaDemoData } from '@/components/dashboard/OdontogramaModal';
import type { MapaEsteticoDemoData } from '@/components/dashboard/MapaEsteticoModal';
import type { ProntuarioPsicoDemoData } from '@/components/crm/ProntuarioPsicoModal';
import type { FichaPodologicaDemoData } from '@/components/dashboard/FichaPodologicaModal';

export type DemoNichoId =
  | 'barbearia'
  | 'salao_beleza'
  | 'podologia'
  | 'dentista'
  | 'clinica_estetica'
  | 'psicologia'
  | 'pet_shop'
  | 'estudio_tatuagem';

export interface DemoServicoItem {
  id: string;
  nome: string;
  duracaoMinutos: 15 | 30 | 45 | 60;
  intervaloMinutos: number;
  preco: number;
  ativo: boolean;
}

export interface DemoConfigIa {
  nomeAssistente: string;
  horarioAtendimento: string;
  googleReviewUrl: string;
  baseConhecimento: string;
}

export interface DemoAgendamentoItem {
  id: string;
  clienteNome: string;
  servico: string;
  profissional: string;
  horario: string;
  valor: number;
  status: 'confirmado' | 'concluido' | 'pendente_pin';
}

export interface DemoClienteKanban {
  id: string;
  nome: string;
  telefone: string;
  etapa: 'lead' | 'agendado' | 'atendido' | 'no_show' | 'fidelizado';
  visitas: number;
  tags: string[];
  detalheNicho: string;
}

export interface DemoNichoPreset {
  id: DemoNichoId;
  rotulo: string;
  nomeEstabelecimento: string;
  faturamentoMes: number;
  agendamentosMes: number;
  comparecimentoPct: number;
  horasEconomizadas: number;
  agendamentosHoje: DemoAgendamentoItem[];
  clientes: DemoClienteKanban[];
  servicos: DemoServicoItem[];
  configIa: DemoConfigIa;
  destaqueEspecialidade: {
    titulo: string;
    subtitulo: string;
    itens: Array<{ label: string; valor: string; status: 'ok' | 'alerta' | 'destaque' }>;
  };
}

export const DEMO_NICHOS_LISTA: Array<{ id: DemoNichoId; rotulo: string }> = [
  { id: 'barbearia', rotulo: 'Barbearia' },
  { id: 'salao_beleza', rotulo: 'Salão de Beleza' },
  { id: 'podologia', rotulo: 'Podologia' },
  { id: 'dentista', rotulo: 'Odontologia' },
  { id: 'clinica_estetica', rotulo: 'Estética' },
  { id: 'psicologia', rotulo: 'Psicologia' },
  { id: 'pet_shop', rotulo: 'Pet Shop' },
  { id: 'estudio_tatuagem', rotulo: 'Tatuagem' },
];

const NICHO_ALIASES: Record<string, DemoNichoId> = {
  barbearia: 'barbearia',
  barbeiro: 'barbearia',
  barber: 'barbearia',
  salao_beleza: 'salao_beleza',
  salao: 'salao_beleza',
  salao_de_beleza: 'salao_beleza',
  cabeleireiro: 'salao_beleza',
  podologia: 'podologia',
  podologo: 'podologia',
  podologa: 'podologia',
  dentista: 'dentista',
  odontologia: 'dentista',
  odonto: 'dentista',
  clinica_odontologica: 'dentista',
  clinica_estetica: 'clinica_estetica',
  estetica: 'clinica_estetica',
  biomedicina: 'clinica_estetica',
  sobrancelha: 'clinica_estetica',
  sobrancelhas: 'clinica_estetica',
  unhas: 'clinica_estetica',
  nail: 'clinica_estetica',
  psicologia: 'psicologia',
  psicologo: 'psicologia',
  psicologa: 'psicologia',
  terapia: 'psicologia',
  pet_shop: 'pet_shop',
  pet: 'pet_shop',
  petshop: 'pet_shop',
  banho_e_tosa: 'pet_shop',
  veterinaria: 'pet_shop',
  estudio_tatuagem: 'estudio_tatuagem',
  tatuagem: 'estudio_tatuagem',
  tattoo: 'estudio_tatuagem',
  tatuador: 'estudio_tatuagem',
};

export function resolverNichoDemo(
  rawParam?: string | null,
  fallback: DemoNichoId = 'barbearia'
): { nicho: DemoNichoId; foiInformado: boolean } {
  if (!rawParam || !rawParam.trim()) {
    return { nicho: fallback, foiInformado: false };
  }
  const normalizado = rawParam
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\s-]+/g, '_');

  const resolvido = NICHO_ALIASES[normalizado];
  if (resolvido) {
    return { nicho: resolvido, foiInformado: true };
  }
  return { nicho: fallback, foiInformado: false };
}

export interface DemoImagemNicho {
  localSrc: string;
  fallbackSrc: string;
  alt: string;
}

export function obterImagemNichoDemo(
  nicho: DemoNichoId,
  rawParam?: string | null
): DemoImagemNicho {
  const rawNorm = (rawParam || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (rawNorm.includes('sobrancelha')) {
    return {
      localSrc: '/images/nichos/sobrancelhas.jpg',
      fallbackSrc:
        'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80',
      alt: 'Estúdio de design de sobrancelhas e visagismo',
    };
  }
  if (rawNorm.includes('unha') || rawNorm.includes('nail')) {
    return {
      localSrc: '/images/nichos/unhas.jpg',
      fallbackSrc:
        'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80',
      alt: 'Estúdio especializado em nail design e alongamento',
    };
  }

  switch (nicho) {
    case 'clinica_estetica':
      return {
        localSrc: '/images/nichos/estetica.jpg',
        fallbackSrc:
          'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80',
        alt: 'Ambiente editorial de estética avançada',
      };
    case 'dentista':
      return {
        localSrc: '/images/nichos/odontologia.jpg',
        fallbackSrc:
          'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=900&q=80',
        alt: 'Consultório odontológico contemporâneo',
      };
    case 'podologia':
      return {
        localSrc: '/images/nichos/podologia.jpg',
        fallbackSrc:
          'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=900&q=80',
        alt: 'Sala clínica de podologia',
      };
    case 'salao_beleza':
      return {
        localSrc: '/images/nichos/unhas.jpg',
        fallbackSrc:
          'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80',
        alt: 'Estúdio de beleza e design',
      };
    case 'barbearia':
      return {
        localSrc: '/images/nichos/barbearia.jpg',
        fallbackSrc:
          'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=900&q=80',
        alt: 'Barbearia clássica e atendimento com hora marcada',
      };
    case 'pet_shop':
      return {
        localSrc: '/images/nichos/petshop.jpg',
        fallbackSrc:
          'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=900&q=80',
        alt: 'Cuidado especializado para pets',
      };
    case 'psicologia':
      return {
        localSrc: '/images/nichos/sobrancelhas.jpg',
        fallbackSrc:
          'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
        alt: 'Consultório reservado e acolhedor',
      };
    case 'estudio_tatuagem':
      return {
        localSrc: '/images/nichos/barbearia.jpg',
        fallbackSrc:
          'https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?auto=format&fit=crop&w=900&q=80',
        alt: 'Estúdio autoral com atendimento agendado',
      };
  }
}

const DEMO_RESERVA_STORAGE_KEY = 'flowagenda_demo_reservas_v1';

export function salvarReservaDemoMemoria(
  nicho: DemoNichoId,
  agendamento: DemoAgendamentoItem
): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.sessionStorage.getItem(DEMO_RESERVA_STORAGE_KEY);
    const mapa: Partial<Record<DemoNichoId, DemoAgendamentoItem[]>> = raw
      ? JSON.parse(raw)
      : {};
    const listaAtual = Array.isArray(mapa[nicho]) ? mapa[nicho]! : [];
    const semDuplicata = listaAtual.filter((item) => item.id !== agendamento.id);
    mapa[nicho] = [agendamento, ...semDuplicata].slice(0, 6);
    window.sessionStorage.setItem(DEMO_RESERVA_STORAGE_KEY, JSON.stringify(mapa));
  } catch {
    // Ignora restrições de storage em navegação privada
  }
}

export function lerReservasDemoMemoria(nicho: DemoNichoId): DemoAgendamentoItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(DEMO_RESERVA_STORAGE_KEY);
    if (!raw) return [];
    const mapa: Partial<Record<DemoNichoId, DemoAgendamentoItem[]>> = JSON.parse(raw);
    return Array.isArray(mapa[nicho]) ? mapa[nicho]! : [];
  } catch {
    return [];
  }
}

export function obterPresetDemoNicho(nicho: DemoNichoId): {
  preset: DemoNichoPreset;
  dict: NicheDictionary;
} {
  const dict = getNicheDictionary(nicho);

  const presets: Record<DemoNichoId, DemoNichoPreset> = {
    barbearia: {
      id: 'barbearia',
      rotulo: 'Barbearia',
      nomeEstabelecimento: 'Barbearia Vintage Club (Demo)',
      faturamentoMes: 14850,
      agendamentosMes: 218,
      comparecimentoPct: 96,
      horasEconomizadas: 34,
      agendamentosHoje: [
        { id: 'b1', clienteNome: 'Lucas Andrade', servico: 'Combo Corte + Barba', profissional: 'Carlos Henrique', horario: '14:00', valor: 90, status: 'concluido' },
        { id: 'b2', clienteNome: 'Rafael Souza', servico: 'Corte Degradê', profissional: 'Felipe Duarte', horario: '15:30', valor: 55, status: 'confirmado' },
        { id: 'b3', clienteNome: 'Marcos Vinícius', servico: 'Barba Terapia', profissional: 'Carlos Henrique', horario: '17:00', valor: 45, status: 'pendente_pin' },
      ],
      clientes: [
        { id: 'bc1', nome: 'Lucas Andrade', telefone: '(31) 99812-0001', etapa: 'fidelizado', visitas: 9, tags: ['VIP', 'Combo'], detalheNicho: 'Degradê navalhado + barba a cada 15 dias' },
        { id: 'bc2', nome: 'Rafael Souza', telefone: '(31) 99812-0002', etapa: 'agendado', visitas: 3, tags: ['Pontual'], detalheNicho: 'Prefere atendimento às 15h30' },
        { id: 'bc3', nome: 'Marcos Vinícius', telefone: '(31) 99812-0003', etapa: 'lead', visitas: 0, tags: ['WhatsApp IA'], detalheNicho: 'Aguardando confirmação do PIN' },
        { id: 'bc4', nome: 'Bruno Ferreira', telefone: '(31) 99812-0004', etapa: 'atendido', visitas: 1, tags: ['Corte Tesoura'], detalheNicho: 'Primeiro atendimento concluído' },
      ],
      servicos: [
        { id: 'bs1', nome: 'Corte Degradê Navalhado', duracaoMinutos: 30, intervaloMinutos: 5, preco: 55, ativo: true },
        { id: 'bs2', nome: 'Barba Terapia c/ Toalha Quente', duracaoMinutos: 30, intervaloMinutos: 5, preco: 45, ativo: true },
        { id: 'bs3', nome: 'Combo Corte + Barba', duracaoMinutos: 60, intervaloMinutos: 10, preco: 90, ativo: true },
        { id: 'bs4', nome: 'Acabamento / Pezinho', duracaoMinutos: 15, intervaloMinutos: 0, preco: 30, ativo: true },
      ],
      configIa: {
        nomeAssistente: 'Lara',
        horarioAtendimento: 'Seg a Sáb • 09h00 às 20h00',
        googleReviewUrl: 'https://g.page/r/barbearia-vintage-demo/review',
        baseConhecimento: 'Aceitamos Pix, débito e crédito. Chegar 5 minutos antes do horário reservado. Estacionamento conveniado na rua lateral.',
      },
      destaqueEspecialidade: {
        titulo: 'Preferências & Recorrência da Cadeira',
        subtitulo: 'Histórico rápido para fidelizar o cliente sem perguntar tudo de novo.',
        itens: [
          { label: 'Estilo preferido', valor: 'Degradê navalhado + acabamento quadrado', status: 'destaque' },
          { label: 'Frequência média', valor: 'Retorno a cada 15 dias', status: 'ok' },
          { label: 'Avaliação Google 5★', valor: 'Solicitação automática ativa (2h pós-corte)', status: 'ok' },
        ],
      },
    },
    podologia: {
      id: 'podologia',
      rotulo: 'Podologia',
      nomeEstabelecimento: 'Clínica Pés Saudáveis (Demo)',
      faturamentoMes: 18400,
      agendamentosMes: 132,
      comparecimentoPct: 98,
      horasEconomizadas: 28,
      agendamentosHoje: [
        { id: 'p1', clienteNome: 'Helena Moreira', servico: 'Podoprofilaxia Completa', profissional: 'Dra. Patrícia Lima', horario: '14:00', valor: 140, status: 'concluido' },
        { id: 'p2', clienteNome: 'José Roberto', servico: 'Tratamento de Unha Encravada', profissional: 'Dra. Patrícia Lima', horario: '15:30', valor: 180, status: 'confirmado' },
        { id: 'p3', clienteNome: 'Sônia Aparecida', servico: 'Aplicação de Órtese Ungueal', profissional: 'Dr. Tiago Mendes', horario: '17:00', valor: 160, status: 'confirmado' },
      ],
      clientes: [
        { id: 'pc1', nome: 'José Roberto', telefone: '(31) 99711-0010', etapa: 'agendado', visitas: 4, tags: ['Pé Diabético', 'Onicocriptose'], detalheNicho: 'Alerta: Protocolo Pé Diabético ativo na ficha' },
        { id: 'pc2', nome: 'Helena Moreira', telefone: '(31) 99711-0011', etapa: 'fidelizado', visitas: 7, tags: ['Podoprofilaxia', 'Retorno 30d'], detalheNicho: 'Retorno mensal programado (30 dias)' },
        { id: 'pc3', nome: 'Sônia Aparecida', telefone: '(31) 99711-0012', etapa: 'atendido', visitas: 1, tags: ['Órtese Ungueal'], detalheNicho: '1º pododáctilo direito com fibra de memória' },
        { id: 'pc4', nome: 'Eduardo Nunes', telefone: '(31) 99711-0013', etapa: 'lead', visitas: 0, tags: ['Pré-Triagem IA'], detalheNicho: 'Informou dor no hálux pelo WhatsApp' },
      ],
      servicos: [
        { id: 'psv1', nome: 'Podoprofilaxia Completa', duracaoMinutos: 45, intervaloMinutos: 10, preco: 140, ativo: true },
        { id: 'psv2', nome: 'Tratamento de Unha Encravada', duracaoMinutos: 60, intervaloMinutos: 15, preco: 180, ativo: true },
        { id: 'psv3', nome: 'Aplicação de Órtese Ungueal', duracaoMinutos: 45, intervaloMinutos: 10, preco: 160, ativo: true },
        { id: 'psv4', nome: 'Curativo / Retorno Pós-Procedimento', duracaoMinutos: 15, intervaloMinutos: 5, preco: 60, ativo: true },
      ],
      configIa: {
        nomeAssistente: 'Clara',
        horarioAtendimento: 'Seg a Sex 08h30 às 19h • Sáb 09h às 14h',
        googleReviewUrl: 'https://g.page/r/clinica-pes-saudaveis-demo/review',
        baseConhecimento: 'Atendemos protocolo especializado para Pé Diabético, onicocriptose, onicomicose e órteses. Materiais 100% esterilizados em autoclave.',
      },
      destaqueEspecialidade: {
        titulo: 'Ficha Podológica & Protocolo Pé Diabético',
        subtitulo: 'Mapeamento dos dois pés + alertas clínicos antes do paciente sentar na cadeira.',
        itens: [
          { label: 'Pé Direito — 1º Pododáctilo (Hálux)', valor: 'Onicocriptose (Unha Encravada)', status: 'alerta' },
          { label: 'Pé Esquerdo — Região Plantar', valor: 'Calosidade leve / Hidratação', status: 'destaque' },
          { label: 'Retorno recomendado', valor: 'A cada 30 dias (lembrete automático)', status: 'ok' },
        ],
      },
    },
    dentista: {
      id: 'dentista',
      rotulo: 'Odontologia',
      nomeEstabelecimento: 'Clínica OdontoLife (Demo)',
      faturamentoMes: 32600,
      agendamentosMes: 164,
      comparecimentoPct: 97,
      horasEconomizadas: 41,
      agendamentosHoje: [
        { id: 'd1', clienteNome: 'Camila Rocha', servico: 'Profilaxia e Limpeza', profissional: 'Dra. Juliana Alves', horario: '14:00', valor: 220, status: 'concluido' },
        { id: 'd2', clienteNome: 'André Cardoso', servico: 'Avaliação Ortodôntica', profissional: 'Dr. Rodrigo Costa', horario: '15:30', valor: 150, status: 'confirmado' },
        { id: 'd3', clienteNome: 'Beatriz Gomes', servico: 'Clareamento Supervisionado', profissional: 'Dra. Juliana Alves', horario: '17:00', valor: 480, status: 'confirmado' },
      ],
      clientes: [
        { id: 'dc1', nome: 'Camila Rocha', telefone: '(31) 99600-0020', etapa: 'fidelizado', visitas: 5, tags: ['Limpeza / Profilaxia'], detalheNicho: 'Retorno semestral preventivo' },
        { id: 'dc2', nome: 'André Cardoso', telefone: '(31) 99600-0021', etapa: 'agendado', visitas: 2, tags: ['Ortodontia'], detalheNicho: 'Dente 16 em acompanhamento' },
        { id: 'dc3', nome: 'Beatriz Gomes', telefone: '(31) 99600-0022', etapa: 'atendido', visitas: 1, tags: ['Clareamento'], detalheNicho: 'Orçamento aprovado na ficha' },
        { id: 'dc4', nome: 'Thiago Ribeiro', telefone: '(31) 99600-0023', etapa: 'lead', visitas: 0, tags: ['Primeira Consulta'], detalheNicho: 'Solicitou avaliação via WhatsApp' },
      ],
      servicos: [
        { id: 'ds1', nome: 'Avaliação Clínica + Planejamento', duracaoMinutos: 30, intervaloMinutos: 10, preco: 150, ativo: true },
        { id: 'ds2', nome: 'Profilaxia e Limpeza Completa', duracaoMinutos: 45, intervaloMinutos: 10, preco: 220, ativo: true },
        { id: 'ds3', nome: 'Restauração em Resina Composta', duracaoMinutos: 60, intervaloMinutos: 15, preco: 420, ativo: true },
        { id: 'ds4', nome: 'Revisão / Retorno Rápido', duracaoMinutos: 15, intervaloMinutos: 5, preco: 90, ativo: true },
      ],
      configIa: {
        nomeAssistente: 'Sofia',
        horarioAtendimento: 'Seg a Sex • 08h00 às 19h30',
        googleReviewUrl: 'https://g.page/r/odontolife-demo/review',
        baseConhecimento: 'Atendimento particular com parcelamento em até 6x sem juros no cartão. Convênios atendidos mediante confirmação prévia de carteirinha.',
      },
      destaqueEspecialidade: {
        titulo: 'Odontograma FDI & Plano de Tratamento',
        subtitulo: 'Visão clínica por dente com orçamento e alertas de anamnese.',
        itens: [
          { label: 'Dente 16 (Molar Superior Direito)', valor: 'Em Tratamento — Restauração', status: 'alerta' },
          { label: 'Dente 21 (Incisivo Central)', valor: 'Concluído — Estética', status: 'ok' },
          { label: 'Alergias na Anamnese', valor: 'Nenhuma alergia registrada', status: 'destaque' },
        ],
      },
    },
    clinica_estetica: {
      id: 'clinica_estetica',
      rotulo: 'Estética',
      nomeEstabelecimento: 'Instituto Lumière Estética (Demo)',
      faturamentoMes: 27900,
      agendamentosMes: 118,
      comparecimentoPct: 95,
      horasEconomizadas: 31,
      agendamentosHoje: [
        { id: 'e1', clienteNome: 'Mariana Castilho', servico: 'Avaliação Harmonização', profissional: 'Dra. Larissa Prado', horario: '14:00', valor: 180, status: 'concluido' },
        { id: 'e2', clienteNome: 'Fernanda Dias', servico: 'Limpeza de Pele Profunda', profissional: 'Amanda Nogueira', horario: '15:30', valor: 210, status: 'confirmado' },
        { id: 'e3', clienteNome: 'Renata Vieira', servico: 'Bioestimulador de Colágeno', profissional: 'Dra. Larissa Prado', horario: '17:00', valor: 950, status: 'confirmado' },
      ],
      clientes: [
        { id: 'ec1', nome: 'Mariana Castilho', telefone: '(31) 99500-0030', etapa: 'fidelizado', visitas: 6, tags: ['Facial', 'VIP'], detalheNicho: 'Mapa facial atualizado com pontos e doses' },
        { id: 'ec2', nome: 'Fernanda Dias', telefone: '(31) 99500-0031', etapa: 'agendado', visitas: 2, tags: ['Skin Care'], detalheNicho: 'Sessão quinzenal confirmada' },
        { id: 'ec3', nome: 'Renata Vieira', telefone: '(31) 99500-0032', etapa: 'atendido', visitas: 1, tags: ['Bioestimulador'], detalheNicho: 'Protocolo corporal em andamento' },
        { id: 'ec4', nome: 'Juliana Costa', telefone: '(31) 99500-0033', etapa: 'lead', visitas: 0, tags: ['WhatsApp IA'], detalheNicho: 'Tirou dúvidas sobre pré-procedimento' },
      ],
      servicos: [
        { id: 'es1', nome: 'Avaliação Facial / Corporal', duracaoMinutos: 30, intervaloMinutos: 10, preco: 180, ativo: true },
        { id: 'es2', nome: 'Limpeza de Pele Profunda', duracaoMinutos: 60, intervaloMinutos: 15, preco: 210, ativo: true },
        { id: 'es3', nome: 'Aplicação de Toxina Botulínica', duracaoMinutos: 45, intervaloMinutos: 15, preco: 950, ativo: true },
        { id: 'es4', nome: 'Retoque / Revisão Fotográfica', duracaoMinutos: 15, intervaloMinutos: 5, preco: 0, ativo: true },
      ],
      configIa: {
        nomeAssistente: 'Helena',
        horarioAtendimento: 'Seg a Sáb • 09h00 às 19h00',
        googleReviewUrl: 'https://g.page/r/lumiere-estetica-demo/review',
        baseConhecimento: 'Orientar pacientes a comparecerem sem maquiagem em limpezas de pele e evitar exposição solar intensa nas 48h anteriores.',
      },
      destaqueEspecialidade: {
        titulo: 'Mapa Estético Facial & Corporal',
        subtitulo: 'Registro visual de áreas aplicadas, doses e orientações pós-atendimento.',
        itens: [
          { label: 'Região Frontal / Glabela', valor: 'Aplicação registrada há 90 dias', status: 'destaque' },
          { label: 'Protocolo Corporal', valor: 'Drenagem + Bioestimulador', status: 'ok' },
          { label: 'Restrições clínicas', valor: 'Sem restrições informadas na pré-triagem', status: 'ok' },
        ],
      },
    },
    psicologia: {
      id: 'psicologia',
      rotulo: 'Psicologia',
      nomeEstabelecimento: 'Espaço Mente Serena (Demo)',
      faturamentoMes: 16200,
      agendamentosMes: 96,
      comparecimentoPct: 97,
      horasEconomizadas: 24,
      agendamentosHoje: [
        { id: 'ps1', clienteNome: 'Paciente A. M.', servico: 'Sessão Individual Online', profissional: 'Dra. Sofia Martins', horario: '14:00', valor: 180, status: 'concluido' },
        { id: 'ps2', clienteNome: 'Paciente R. L.', servico: 'Sessão Presencial', profissional: 'Dra. Sofia Martins', horario: '15:30', valor: 180, status: 'confirmado' },
        { id: 'ps3', clienteNome: 'Paciente C. S.', servico: 'Primeira Sessão Online', profissional: 'Dr. Henrique Vaz', horario: '17:00', valor: 180, status: 'confirmado' },
      ],
      clientes: [
        { id: 'psc1', nome: 'Paciente A. M.', telefone: '(31) 99400-0040', etapa: 'fidelizado', visitas: 12, tags: ['Online', 'Adulto'], detalheNicho: 'Acompanhamento semanal • Sigilo LGPD ativo' },
        { id: 'psc2', nome: 'Paciente R. L.', telefone: '(31) 99400-0041', etapa: 'agendado', visitas: 4, tags: ['Presencial'], detalheNicho: 'Sessão confirmada com PIN' },
        { id: 'psc3', nome: 'Paciente C. S.', telefone: '(31) 99400-0042', etapa: 'atendido', visitas: 1, tags: ['Primeira Sessão'], detalheNicho: 'Triagem estritamente administrativa' },
        { id: 'psc4', nome: 'Contato Novo', telefone: '(31) 99400-0043', etapa: 'lead', visitas: 0, tags: ['Online'], detalheNicho: 'Informou preferência por atendimento online' },
      ],
      servicos: [
        { id: 'pss1', nome: 'Sessão Individual Online', duracaoMinutos: 45, intervaloMinutos: 15, preco: 180, ativo: true },
        { id: 'pss2', nome: 'Sessão Individual Presencial', duracaoMinutos: 45, intervaloMinutos: 15, preco: 180, ativo: true },
        { id: 'pss3', nome: 'Primeira Sessão / Acolhimento', duracaoMinutos: 60, intervaloMinutos: 15, preco: 200, ativo: true },
      ],
      configIa: {
        nomeAssistente: 'Bia (Triagem Administrativa)',
        horarioAtendimento: 'Seg a Sex • 08h00 às 20h00',
        googleReviewUrl: '',
        baseConhecimento: 'Triagem estritamente administrativa: informar apenas horários disponíveis, valores e modalidade (Online ou Presencial). Nunca solicitar relatos clínicos no WhatsApp.',
      },
      destaqueEspecialidade: {
        titulo: 'Blindagem Ética & Sigilo LGPD (CRP)',
        subtitulo: 'A IA nunca solicita relatos emocionais no WhatsApp e o Google Review fica bloqueado.',
        itens: [
          { label: 'Triagem no WhatsApp', valor: 'Apenas modalidade (Online/Presencial) e horário', status: 'ok' },
          { label: 'Prontuário de Sessões', valor: 'Isolado no painel (jamais enviado para a IA)', status: 'destaque' },
          { label: 'Avaliação Pública Google', valor: 'Desativada automaticamente por diretriz ética', status: 'alerta' },
        ],
      },
    },
    pet_shop: {
      id: 'pet_shop',
      rotulo: 'Pet Shop',
      nomeEstabelecimento: 'Pet Care Bichos & Mimos (Demo)',
      faturamentoMes: 19600,
      agendamentosMes: 175,
      comparecimentoPct: 96,
      horasEconomizadas: 36,
      agendamentosHoje: [
        { id: 'pt1', clienteNome: 'Rodrigo Medeiros (Thor)', servico: 'Banho e Tosa Porte Grande', profissional: 'Carla Oliveira', horario: '14:00', valor: 110, status: 'concluido' },
        { id: 'pt2', clienteNome: 'Patrícia Campos (Mel)', servico: 'Tosa Higiênica + Hidratação', profissional: 'Carla Oliveira', horario: '15:30', valor: 85, status: 'confirmado' },
        { id: 'pt3', clienteNome: 'Gabriel Lima (Luna)', servico: 'Banho Felino Especial', profissional: 'Bruno Santos', horario: '17:00', valor: 95, status: 'confirmado' },
      ],
      clientes: [
        { id: 'ptc1', nome: 'Rodrigo Medeiros', telefone: '(31) 99300-0050', etapa: 'fidelizado', visitas: 10, tags: ['Porte Grande', 'Recorrente'], detalheNicho: 'Pet: Thor (Golden Retriever • Dócil)' },
        { id: 'ptc2', nome: 'Patrícia Campos', telefone: '(31) 99300-0051', etapa: 'agendado', visitas: 3, tags: ['Porte Pequeno'], detalheNicho: 'Pet: Mel (Shih-Tzu • Alergia a perfume)' },
        { id: 'ptc3', nome: 'Gabriel Lima', telefone: '(31) 99300-0052', etapa: 'atendido', visitas: 1, tags: ['Gato'], detalheNicho: 'Pet: Luna (Persa • Banho rápido)' },
        { id: 'ptc4', nome: 'Vanessa Alves', telefone: '(31) 99300-0053', etapa: 'lead', visitas: 0, tags: ['WhatsApp IA'], detalheNicho: 'Consultou vaga para sábado de manhã' },
      ],
      servicos: [
        { id: 'pts1', nome: 'Banho e Tosa Porte Pequeno', duracaoMinutos: 45, intervaloMinutos: 10, preco: 75, ativo: true },
        { id: 'pts2', nome: 'Banho e Tosa Porte Grande', duracaoMinutos: 60, intervaloMinutos: 15, preco: 110, ativo: true },
        { id: 'pts3', nome: 'Tosa Higiênica + Hidratação', duracaoMinutos: 30, intervaloMinutos: 10, preco: 85, ativo: true },
        { id: 'pts4', nome: 'Corte de Unhas Rápido', duracaoMinutos: 15, intervaloMinutos: 5, preco: 35, ativo: true },
      ],
      configIa: {
        nomeAssistente: 'Mel',
        horarioAtendimento: 'Ter a Sáb • 08h30 às 18h30',
        googleReviewUrl: 'https://g.page/r/petcare-bichos-demo/review',
        baseConhecimento: 'Perguntar porte e raça do pet antes de confirmar o tempo de banho. Informar que usamos shampoo hipoalergênico e enviamos aviso no WhatsApp quando o pet estiver pronto.',
      },
      destaqueEspecialidade: {
        titulo: 'Cadastro de Pets do Tutor',
        subtitulo: 'Espécie, porte, docilidade e alergias prontos antes do banho e tosa.',
        itens: [
          { label: 'Thor — Cachorro (Golden Retriever)', valor: 'Porte Grande • Dócil', status: 'ok' },
          { label: 'Mel — Cachorro (Shih-Tzu)', valor: 'Porte Pequeno • Sem perfume (alergia)', status: 'alerta' },
          { label: 'Aviso de retirada', valor: 'Mensagem automática quando o pet fica pronto', status: 'destaque' },
        ],
      },
    },
    salao_beleza: {
      id: 'salao_beleza',
      rotulo: 'Salão de Beleza',
      nomeEstabelecimento: 'Studio Belle Femme (Demo)',
      faturamentoMes: 22400,
      agendamentosMes: 184,
      comparecimentoPct: 95,
      horasEconomizadas: 38,
      agendamentosHoje: [
        { id: 'sb1', clienteNome: 'Aline Tavares', servico: 'Escova Modelada + Hidratação', profissional: 'Camila Freitas', horario: '14:00', valor: 120, status: 'concluido' },
        { id: 'sb2', clienteNome: 'Larissa Moura', servico: 'Corte Feminino + Finalização', profissional: 'Renata Dias', horario: '15:30', valor: 145, status: 'confirmado' },
        { id: 'sb3', clienteNome: 'Bianca Rocha', servico: 'Design de Sobrancelhas', profissional: 'Camila Freitas', horario: '17:00', valor: 65, status: 'pendente_pin' },
      ],
      clientes: [
        { id: 'sbc1', nome: 'Aline Tavares', telefone: '(31) 99200-0060', etapa: 'fidelizado', visitas: 8, tags: ['Cronograma Capilar'], detalheNicho: 'Retorno quinzenal de hidratação' },
        { id: 'sbc2', nome: 'Larissa Moura', telefone: '(31) 99200-0061', etapa: 'agendado', visitas: 3, tags: ['Corte'], detalheNicho: 'Confirmou horário com código PIN' },
        { id: 'sbc3', nome: 'Bianca Rocha', telefone: '(31) 99200-0062', etapa: 'lead', visitas: 0, tags: ['WhatsApp IA'], detalheNicho: 'Aguardando PIN para design de sobrancelhas' },
        { id: 'sbc4', nome: 'Tatiana Ribeiro', telefone: '(31) 99200-0063', etapa: 'atendido', visitas: 1, tags: ['Escova'], detalheNicho: 'Primeiro atendimento concluído' },
      ],
      servicos: [
        { id: 'sbs1', nome: 'Corte Feminino + Finalização', duracaoMinutos: 60, intervaloMinutos: 10, preco: 145, ativo: true },
        { id: 'sbs2', nome: 'Escova Modelada + Hidratação', duracaoMinutos: 45, intervaloMinutos: 10, preco: 120, ativo: true },
        { id: 'sbs3', nome: 'Design de Sobrancelhas', duracaoMinutos: 30, intervaloMinutos: 5, preco: 65, ativo: true },
        { id: 'sbs4', nome: 'Manicure Express', duracaoMinutos: 30, intervaloMinutos: 5, preco: 45, ativo: true },
      ],
      configIa: {
        nomeAssistente: 'Bella',
        horarioAtendimento: 'Ter a Sáb • 09h00 às 20h00',
        googleReviewUrl: 'https://g.page/r/studio-belle-femme-demo/review',
        baseConhecimento: 'Para colorações e mechas, orientar avaliação prévia de 15 minutos. Cancelamentos sem custo até 4 horas antes do horário.',
      },
      destaqueEspecialidade: {
        titulo: 'Fidelização & Cronograma Capilar',
        subtitulo: 'Controle de retorno por profissional e disparo automático de avaliações 5 estrelas.',
        itens: [
          { label: 'Preferência de atendimento', valor: 'Escolha livre de especialista ou primeiro horário', status: 'destaque' },
          { label: 'Lembrete anti-falta', valor: 'Confirmação automática 2h antes via WhatsApp', status: 'ok' },
          { label: 'Google Meu Negócio', valor: 'Convite automático pós-atendimento ativo', status: 'ok' },
        ],
      },
    },
    estudio_tatuagem: {
      id: 'estudio_tatuagem',
      rotulo: 'Tatuagem',
      nomeEstabelecimento: 'BlackLine Tattoo Studio (Demo)',
      faturamentoMes: 26800,
      agendamentosMes: 74,
      comparecimentoPct: 98,
      horasEconomizadas: 29,
      agendamentosHoje: [
        { id: 'tt1', clienteNome: 'Igor Mendes', servico: 'Sessão Fine Line (Antebraço)', profissional: 'Lucas Ink', horario: '14:00', valor: 450, status: 'concluido' },
        { id: 'tt2', clienteNome: 'Amanda Souza', servico: 'Orçamento & Alinhamento de Arte', profissional: 'Marina Art', horario: '15:30', valor: 80, status: 'confirmado' },
        { id: 'tt3', clienteNome: 'Diego Farias', servico: 'Retoque de Cicatrização', profissional: 'Lucas Ink', horario: '17:00', valor: 120, status: 'confirmado' },
      ],
      clientes: [
        { id: 'ttc1', nome: 'Igor Mendes', telefone: '(31) 99100-0070', etapa: 'fidelizado', visitas: 4, tags: ['Fine Line', 'Sinal Pix'], detalheNicho: 'Projeto em fechamento de antebraço' },
        { id: 'ttc2', nome: 'Amanda Souza', telefone: '(31) 99100-0071', etapa: 'agendado', visitas: 1, tags: ['Primeira Tattoo'], detalheNicho: 'Horário reservado com sinal confirmado' },
        { id: 'ttc3', nome: 'Diego Farias', telefone: '(31) 99100-0072', etapa: 'atendido', visitas: 2, tags: ['Retoque'], detalheNicho: 'Cicatrização acompanhada em 30 dias' },
        { id: 'ttc4', nome: 'Caio Martins', telefone: '(31) 99100-0073', etapa: 'lead', visitas: 0, tags: ['WhatsApp IA'], detalheNicho: 'Enviou referência de tamanho e local' },
      ],
      servicos: [
        { id: 'tts1', nome: 'Alinhamento de Arte / Orçamento', duracaoMinutos: 30, intervaloMinutos: 10, preco: 80, ativo: true },
        { id: 'tts2', nome: 'Sessão Minimalista / Fine Line', duracaoMinutos: 60, intervaloMinutos: 15, preco: 450, ativo: true },
        { id: 'tts3', nome: 'Retoque Pós-Cicatrização', duracaoMinutos: 30, intervaloMinutos: 10, preco: 120, ativo: true },
        { id: 'tts4', nome: 'Avaliação Rápida de Pele', duracaoMinutos: 15, intervaloMinutos: 5, preco: 0, ativo: true },
      ],
      configIa: {
        nomeAssistente: 'Ravena',
        horarioAtendimento: 'Ter a Sáb • 10h00 às 20h00',
        googleReviewUrl: 'https://g.page/r/blackline-tattoo-demo/review',
        baseConhecimento: 'Solicitar ao cliente que informe parte do corpo e tamanho aproximado em centímetros. Atendimento exclusivo para maiores de 18 anos.',
      },
      destaqueEspecialidade: {
        titulo: 'Reserva de Sessão & Retoque Programado',
        subtitulo: 'Evite cadeira parada por falta em sessões longas com confirmação por PIN e retorno em 30 dias.',
        itens: [
          { label: 'Confirmação de Sessão', valor: 'Trava atômica de 10 min + PIN no WhatsApp', status: 'destaque' },
          { label: 'Pré-atendimento IA', valor: 'Coleta local do corpo e tamanho antes do tatuador', status: 'ok' },
          { label: 'Pós-tattoo 30 dias', valor: 'Lembrete automático de revisão e avaliação 5 estrelas', status: 'ok' },
        ],
      },
    },
  };

  return { preset: presets[nicho], dict };
}

export const DEMO_MODULO_DADOS_INICIAIS: {
  odontograma: OdontogramaDemoData;
  mapaEstetico: MapaEsteticoDemoData;
  prontuarioPsico: ProntuarioPsicoDemoData;
  pets: Pet[];
  fichaPodologica: FichaPodologicaDemoData;
} = {
  odontograma: {
    dentes: {
      '16': { numero: 16, status: 'tratamento', observacao: 'Restauração em resina composta agendada' },
      '24': { numero: 24, status: 'atencao', observacao: 'Sensibilidade ao frio — avaliar cárie oclusal' },
      '36': { numero: 36, status: 'concluido', observacao: 'Endodontia e coroa finalizadas' },
      '46': { numero: 46, status: 'implante', observacao: 'Implante osseointegrado — revisão semestral' },
    },
    anamnese: {
      alergias: 'Dipirona (relato prévio)',
      condicoesMedicas: 'Bruxismo noturno leve',
      medicacoesEmUso: 'Nenhuma contínua',
      alertaCritico: true,
    },
    planoTratamento: [
      { id: 'pl-1', denteOuRegiao: 'Dente 16', procedimento: 'Restauração Resina Composta', valorEstimado: 420, status: 'aprovado' },
      { id: 'pl-2', denteOuRegiao: 'Arcada Sup/Inf', procedimento: 'Placa Miorrelaxante + Profilaxia', valorEstimado: 980, status: 'orcado' },
      { id: 'pl-3', denteOuRegiao: 'Dente 36', procedimento: 'Revisão Endodôntica', valorEstimado: 250, status: 'concluido' },
    ],
    retornoPrevisto: '2026-12-28',
    exames: [
      { id: 'ex-1', titulo: 'Radiografia Panorâmica Digital', linkOuLocal: 'Arquivo Clínico Local', dataExame: '2026-11-18' },
    ],
    historico: [
      { id: 'hd-1', data: '18/11/2026, 14:30', resumo: 'Avaliação inicial FDI + plano de tratamento aprovado (3 itens).' },
    ],
    observacoesGerais: 'Paciente prefere horários após as 14h e confirmação via WhatsApp.',
  },
  mapaEstetico: {
    marcadores: [
      {
        id: 'me-1',
        vista: 'facial',
        x: 50,
        y: 29,
        regiao: 'Frontal / Testa',
        procedimento: 'Toxina Botulínica Preventiva',
        produtoOuDose: '16U (terço superior)',
        status: 'concluido',
        observacao: 'Aplicação simétrica em linhas frontais dinâmicas',
        dataRegistro: '20/11/2026',
      },
      {
        id: 'me-2',
        vista: 'facial',
        x: 50,
        y: 40,
        regiao: 'Glabela',
        procedimento: 'Toxina Botulínica Glabelar',
        produtoOuDose: '20U (5 pontos)',
        status: 'concluido',
        observacao: 'Controle de contração prócero/corrugadores',
        dataRegistro: '20/11/2026',
      },
      {
        id: 'me-3',
        vista: 'facial',
        x: 65,
        y: 55,
        regiao: 'Malar / Zigomático',
        procedimento: 'Bioestimulador de Colágeno',
        produtoOuDose: 'Hidroxiapatita 1,5 ml',
        status: 'concluido',
        observacao: 'Sustentação malar bilateral com cânula 22G',
        dataRegistro: '20/11/2026',
      },
      {
        id: 'me-4',
        vista: 'facial',
        x: 56,
        y: 67,
        regiao: 'Lábios / Arco do Cupido',
        procedimento: 'Preenchimento Labial + Contorno',
        produtoOuDose: 'Ác. Hialurônico 1,0 ml',
        status: 'em_andamento',
        observacao: 'Hidratação profunda e definição do arco do cupido',
        dataRegistro: '20/11/2026',
      },
      {
        id: 'me-5',
        vista: 'facial',
        x: 50,
        y: 78,
        regiao: 'Mento / Queixo',
        procedimento: 'Estruturação de Mento',
        produtoOuDose: 'Ác. Hialurônico 1,0 ml',
        status: 'agendado',
        observacao: 'Projeção anterior sutil para equilíbrio de perfil',
        dataRegistro: '20/11/2026',
      },
      {
        id: 'me-p1',
        vista: 'perfil',
        x: 66,
        y: 65,
        regiao: 'Submento / Papada',
        procedimento: 'Lipo Enzimática Submentoniana',
        produtoOuDose: 'Enzimas 2,0 ml',
        status: 'concluido',
        observacao: 'Redução de gordura submentoniana',
        dataRegistro: '20/11/2026',
      },
      {
        id: 'me-p2',
        vista: 'perfil',
        x: 56,
        y: 59,
        regiao: 'Linha da Mandíbula',
        procedimento: 'Ácido Hialurônico Estrutural',
        produtoOuDose: '2,0 ml',
        status: 'concluido',
        observacao: 'Definição e contorno mandibular',
        dataRegistro: '20/11/2026',
      },
      {
        id: 'me-p3',
        vista: 'perfil',
        x: 81,
        y: 46,
        regiao: 'Dorso Nasal / Perfil',
        procedimento: 'Rinomodelação',
        produtoOuDose: 'Ác. Hialurônico 0,5 ml',
        status: 'em_andamento',
        observacao: 'Correção sutil de giba e projeção de ponta',
        dataRegistro: '20/11/2026',
      },
      {
        id: 'me-p4',
        vista: 'perfil',
        x: 58,
        y: 47,
        regiao: 'Malar & Têmpora',
        procedimento: 'Bioestimulador (Sculptra)',
        produtoOuDose: '1 frasco',
        status: 'em_andamento',
        observacao: 'Sustentação e projeção lateral',
        dataRegistro: '20/11/2026',
      },
      {
        id: 'me-p5',
        vista: 'perfil',
        x: 47,
        y: 72,
        regiao: 'Pescoço / Cervical',
        procedimento: 'Microbotox Cervical',
        produtoOuDose: 'Bandas platismais',
        status: 'agendado',
        observacao: 'Firmeza e definição cervical',
        dataRegistro: '20/11/2026',
      },
      {
        id: 'me-6',
        vista: 'sobrancelhas',
        x: 40,
        y: 45,
        regiao: 'Início / Ponto Zero (Direita)',
        procedimento: 'Nanopigmentação Fio a Fio',
        produtoOuDose: 'Pigmento Castanho Médio',
        status: 'concluido',
        observacao: 'Transição suave respeitando ponto inicial pela aba nasal',
        dataRegistro: '20/11/2026',
      },
      {
        id: 'me-7',
        vista: 'sobrancelhas',
        x: 22,
        y: 42,
        regiao: 'Ponto Alto / Arqueamento (Direito)',
        procedimento: 'Design Estratégico + Brow Lamination',
        produtoOuDose: 'Passo 1/2 (6 min) + Nutrição',
        status: 'concluido',
        observacao: 'Elevação de 1,5 mm alinhada à borda lateral da íris',
        dataRegistro: '20/11/2026',
      },
      {
        id: 'me-8',
        vista: 'sobrancelhas',
        x: 78,
        y: 42,
        regiao: 'Ponto Alto / Arqueamento (Esquerda)',
        procedimento: 'Design Estratégico + Henna',
        produtoOuDose: 'Castanho Claro (10 min)',
        status: 'em_andamento',
        observacao: 'Correção de assimetria leve no arco esquerdo',
        dataRegistro: '20/11/2026',
      },
      {
        id: 'me-u1',
        vista: 'unhas',
        x: 35,
        y: 31,
        regiao: 'Cutícula & Área de Cuticulagem',
        procedimento: 'Cuticulagem Russa + Hidratação',
        produtoOuDose: 'Broca Diamantada 718',
        status: 'concluido',
        observacao: 'Remoção de pterígio e preparação do leito',
        dataRegistro: '20/11/2026',
      },
      {
        id: 'me-u2',
        vista: 'unhas',
        x: 35,
        y: 27,
        regiao: 'Lâmina Ungueal / Leito',
        procedimento: 'Nivelamento e Preparação Química',
        produtoOuDose: 'Desidratador + Primer não ácido',
        status: 'concluido',
        observacao: 'Controle de oleosidade da lâmina',
        dataRegistro: '20/11/2026',
      },
      {
        id: 'me-u3',
        vista: 'unhas',
        x: 73,
        y: 23,
        regiao: 'Borda Livre / Formato',
        procedimento: 'Formato Amendoado (Almond)',
        produtoOuDose: 'Lixamento técnico simétrico',
        status: 'em_andamento',
        observacao: 'Comprimento uniforme em todas as lâminas',
        dataRegistro: '20/11/2026',
      },
      {
        id: 'me-u4',
        vista: 'unhas',
        x: 66,
        y: 27,
        regiao: 'Ponto de Tensão / Apex',
        procedimento: 'Estruturação em Gel Construtor',
        produtoOuDose: 'Gel Nude + Curvatura C',
        status: 'concluido',
        observacao: 'Alinhamento de curvatura e ponto de tensão',
        dataRegistro: '20/11/2026',
      },
      {
        id: 'me-u5',
        vista: 'unhas',
        x: 80,
        y: 29,
        regiao: 'Alongamento / Gel ou Fibra',
        procedimento: 'Extensão em Fibra de Vidro',
        produtoOuDose: 'Fibra selada + Top Coat',
        status: 'agendado',
        observacao: 'Manutenção programada para 21 dias',
        dataRegistro: '20/11/2026',
      },
      {
        id: 'me-c1',
        vista: 'corporal_frente',
        x: 50,
        y: 41,
        regiao: 'Abdômen & Flancos',
        procedimento: 'Ultraformer MPT + Enzimas',
        produtoOuDose: '200 disparos + 5 ml',
        status: 'em_andamento',
        observacao: 'Remodelação abdominal supra e infraumbilical',
        dataRegistro: '20/11/2026',
      },
      {
        id: 'me-c2',
        vista: 'corporal_costas',
        x: 43,
        y: 51,
        regiao: 'Glúteos',
        procedimento: 'Bioestimulador de Colágeno',
        produtoOuDose: 'Sculptra 1 frasco',
        status: 'concluido',
        observacao: 'Volumização e firmeza glútea bilateral',
        dataRegistro: '20/11/2026',
      },
    ],
    historico: [
      { id: 'he-1', data: '20/11/2026, 16:00', resumo: 'Mapeamento estético multi-vista registrado (Face, Perfil, Sobrancelhas, Unhas e Corporal).' },
    ],
    observacoesGerais: 'Sem intercorrências. Orientada proteção solar FPS 50 e retorno fotográfico em 15 dias.',
  },
  prontuarioPsico: {
    sessoes: [
      {
        id: 'ps-1',
        data_sessao: '2026-12-03',
        modalidade: 'online',
        queixa_demanda: 'Manejo de rotina profissional e qualidade do sono.',
        evolucao_clinica: 'Paciente relata melhor organização semanal após ajustes de limites no trabalho.',
        observacoes_privadas: 'Manter acompanhamento quinzenal de higiene do sono.',
        proximo_passo: 'Revisar registro de pausas na próxima sessão.',
        criado_em: '2026-12-03T18:00:00.000Z',
      },
      {
        id: 'ps-2',
        data_sessao: '2026-11-26',
        modalidade: 'presencial',
        queixa_demanda: 'Sobrecarga em prazos e tensão cervical.',
        evolucao_clinica: 'Boa adesão às técnicas de respiração diafragmática entre sessões.',
        proximo_passo: 'Continuar acompanhamento semanal às quartas-feiras.',
        criado_em: '2026-11-26T18:00:00.000Z',
      },
    ],
    observacoesGerais: 'Sessões regulares às quartas-feiras, 17h00 (sigilo profissional CRP/LGPD).',
  },
  pets: [
    {
      id: 'demo-pet-1',
      lojista_id: 'demo-lojista',
      cliente_id: 'demo-cliente',
      nome: 'Thor',
      especie: 'cachorro',
      raca: 'Golden Retriever',
      porte: 'grande',
      peso_kg: 32.5,
      docilidade: 'docil',
      alergias_observacoes: 'Usar shampoo hipoalergênico neutro.',
      created_at: '2026-11-01T10:00:00.000Z',
      updated_at: '2026-11-01T10:00:00.000Z',
    },
    {
      id: 'demo-pet-2',
      lojista_id: 'demo-lojista',
      cliente_id: 'demo-cliente',
      nome: 'Mel',
      especie: 'cachorro',
      raca: 'Shih-Tzu',
      porte: 'pequeno',
      peso_kg: 5.8,
      docilidade: 'agitado',
      alergias_observacoes: 'Sensível a perfume forte — finalizar sem colônia.',
      created_at: '2026-11-10T14:00:00.000Z',
      updated_at: '2026-11-10T14:00:00.000Z',
    },
  ],
  fichaPodologica: {
    regioes: {
      D_D1: {
        codigo: 'D_D1',
        pe: 'direito',
        nomeRegiao: '1º Pododáctilo (Hálux)',
        status: 'onicocriptose',
        observacao: 'Espiculectomia realizada + curativo oclusivo; evolução satisfatória.',
      },
      E_D1: {
        codigo: 'E_D1',
        pe: 'esquerdo',
        nomeRegiao: '1º Pododáctilo (Hálux)',
        status: 'ortese',
        observacao: 'Órtese de fibra aplicada para correção de curvatura ungueal.',
      },
      D_CALCANEO: {
        codigo: 'D_CALCANEO',
        pe: 'direito',
        nomeRegiao: 'Calcâneo / Calcanhar',
        status: 'calosidade',
        observacao: 'Desbaste de hiperqueratose e hidratação com ureia 10%.',
      },
    },
    anamnese: {
      peDiabetico: true,
      alteracaoVascular: false,
      usoAnticoagulante: false,
      alergias: 'Iodo',
      tipoPisada: 'pronada',
      calcadoHabitual: 'Tênis esportivo fechado',
      alertaCritico: true,
    },
    historico: [
      { id: 'fp-1', data: '22/11/2026', resumo: 'Podoprofilaxia completa + troca de órtese no Hálux esquerdo.' },
      { id: 'fp-2', data: '22/10/2026', resumo: 'Atendimento inicial de onicocriptose no Hálux direito.' },
    ],
    retornoDias: 30,
    cuidadosDomiciliares: 'Secar bem entre os dedos, aplicar creme hidratante apenas no dorso/planta e retornar em 30 dias.',
  },
};
