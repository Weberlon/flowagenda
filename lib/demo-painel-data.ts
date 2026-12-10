import { getNicheDictionary, type NicheDictionary } from '@/lib/niche-dictionary';

export type DemoNichoId =
  | 'barbearia'
  | 'podologia'
  | 'dentista'
  | 'clinica_estetica'
  | 'psicologia'
  | 'pet_shop';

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
  destaqueEspecialidade: {
    titulo: string;
    subtitulo: string;
    itens: Array<{ label: string; valor: string; status: 'ok' | 'alerta' | 'destaque' }>;
  };
}

export const DEMO_NICHOS_LISTA: Array<{ id: DemoNichoId; rotulo: string }> = [
  { id: 'barbearia', rotulo: 'Barbearia' },
  { id: 'podologia', rotulo: 'Podologia' },
  { id: 'dentista', rotulo: 'Odontologia' },
  { id: 'clinica_estetica', rotulo: 'Estética' },
  { id: 'psicologia', rotulo: 'Psicologia' },
  { id: 'pet_shop', rotulo: 'Pet Shop' },
];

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
  };

  return { preset: presets[nicho], dict };
}
