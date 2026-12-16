'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  DollarSign,
  Footprints,
  Lock,
  MessageCircle,
  PawPrint,
  PenTool,
  Plus,
  Scissors,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
  TrendingUp,
  Users,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { getFlowAgendaWhatsAppUrl } from '@/lib/brand-contact';
import { OPCAO2_CLASSES, OPCAO2_TOKENS } from '@/lib/theme-opcao2';
import {
  DEMO_MODULO_DADOS_INICIAIS,
  DEMO_NICHOS_LISTA,
  lerReservasDemoMemoria,
  obterPresetDemoNicho,
  resolverNichoDemo,
  type DemoAgendamentoItem,
  type DemoClienteKanban,
  type DemoConfigIa,
  type DemoNichoId,
  type DemoServicoItem,
} from '@/lib/demo-painel-data';
import {
  OdontogramaModal,
  type OdontogramaDemoData,
} from '@/components/dashboard/OdontogramaModal';
import {
  MapaEsteticoModal,
  type MapaEsteticoDemoData,
} from '@/components/dashboard/MapaEsteticoModal';
import {
  ProntuarioPsicoModal,
  type ProntuarioPsicoDemoData,
} from '@/components/crm/ProntuarioPsicoModal';
import { PetsManagerModal } from '@/components/dashboard/PetsManagerModal';
import {
  FichaPodologicaModal,
  type FichaPodologicaDemoData,
} from '@/components/dashboard/FichaPodologicaModal';
import type { Pet } from '@/types/niche';

type AbaDemoPainel = 'agenda' | 'kanban' | 'especialidade';

const COLUNAS_KANBAN_4: Array<{
  id: DemoClienteKanban['etapa'];
  titulo: string;
  cor: string;
  etapas: DemoClienteKanban['etapa'][];
}> = [
  { id: 'lead', titulo: '1. Novo Lead', cor: '#88C0D0', etapas: ['lead'] },
  { id: 'agendado', titulo: '2. Qualificado IA', cor: '#EBCB8B', etapas: ['agendado'] },
  { id: 'atendido', titulo: '3. Agendado', cor: '#A3BE8C', etapas: ['atendido'] },
  { id: 'fidelizado', titulo: '4. Pós-Atendimento', cor: '#88C0D0', etapas: ['fidelizado', 'no_show'] },
];

function formatBRL(valor: number): string {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function getNicheIcon(nicho: DemoNichoId) {
  switch (nicho) {
    case 'dentista':
      return Stethoscope;
    case 'clinica_estetica':
    case 'salao_beleza':
      return Sparkles;
    case 'podologia':
      return Footprints;
    case 'psicologia':
      return Lock;
    case 'pet_shop':
      return PawPrint;
    case 'estudio_tatuagem':
      return PenTool;
    default:
      return Scissors;
  }
}

export function DemoPainelClient({
  nichoInicial = 'dentista',
}: {
  nichoInicial?: DemoNichoId;
}) {
  const searchParams = useSearchParams();
  const nichoUrlRaw = searchParams.get('nicho');
  const [nicho, setNicho] = useState<DemoNichoId>(nichoInicial);
  const [popoverAberto, setPopoverAberto] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [aba, setAba] = useState<AbaDemoPainel>('agenda');
  const [catalogoAberto, setCatalogoAberto] = useState<boolean>(false);
  const [guiaAberto, setGuiaAberto] = useState<boolean>(true);
  const [passoGuia, setPassoGuia] = useState<number>(0);
  const [{ preset, dict }, setDadosAtuais] = useState(() =>
    obterPresetDemoNicho(nichoInicial)
  );
  const [agendamentos, setAgendamentos] = useState<DemoAgendamentoItem[]>(
    () => obterPresetDemoNicho(nichoInicial).preset.agendamentosHoje
  );
  const [clientes, setClientes] = useState<DemoClienteKanban[]>(
    () => obterPresetDemoNicho(nichoInicial).preset.clientes
  );
  const [servicos, setServicos] = useState<DemoServicoItem[]>(
    () => obterPresetDemoNicho(nichoInicial).preset.servicos
  );
  const [novoServicoNome, setNovoServicoNome] = useState('');
  const [novoServicoDuracao, setNovoServicoDuracao] = useState<15 | 30 | 45 | 60>(30);
  const [novoServicoIntervalo, setNovoServicoIntervalo] = useState(10);
  const [novoServicoPreco, setNovoServicoPreco] = useState('120');

  const [configIa, setConfigIa] = useState<DemoConfigIa>(
    () => obterPresetDemoNicho(nichoInicial).preset.configIa
  );
  const [avisoSimulado, setAvisoSimulado] = useState<string | null>(null);

  // Estado em memória dos módulos especializados por nicho
  const [moduloClienteAtivo, setModuloClienteAtivo] =
    useState<DemoClienteKanban | null>(null);
  const [odontoPorCliente, setOdontoPorCliente] = useState<
    Record<string, OdontogramaDemoData>
  >({});
  const [esteticaPorCliente, setEsteticaPorCliente] = useState<
    Record<string, MapaEsteticoDemoData>
  >({});
  const [psicoPorCliente, setPsicoPorCliente] = useState<
    Record<string, ProntuarioPsicoDemoData>
  >({});
  const [petsPorCliente, setPetsPorCliente] = useState<Record<string, Pet[]>>({});
  const [podologiaPorCliente, setPodologiaPorCliente] = useState<
    Record<string, FichaPodologicaDemoData>
  >({});

  const atalhoPrincipalNicho = useMemo(() => {
    switch (nicho) {
      case 'dentista':
        return {
          rotulo: 'Abrir Odontograma Interativo',
          tipo: 'modal' as const,
        };
      case 'clinica_estetica':
        return {
          rotulo: 'Abrir Mapa Estético',
          tipo: 'modal' as const,
        };
      case 'podologia':
        return {
          rotulo: 'Abrir Ficha Podológica',
          tipo: 'modal' as const,
        };
      case 'psicologia':
        return {
          rotulo: 'Abrir Prontuário Sigiloso',
          tipo: 'modal' as const,
        };
      case 'pet_shop':
        return {
          rotulo: 'Ver Ficha do Pet',
          tipo: 'modal' as const,
        };
      default:
        return {
          rotulo: 'Simular Fluxo com PIN',
          tipo: 'link' as const,
        };
    }
  }, [nicho]);

  const mesclarReservasMemoria = (
    nichoAlvo: DemoNichoId,
    listaBase: DemoAgendamentoItem[]
  ): DemoAgendamentoItem[] => {
    const extras = lerReservasDemoMemoria(nichoAlvo);
    if (extras.length === 0) return listaBase;
    const idsBase = new Set(listaBase.map((item) => item.id));
    const novos = extras.filter((item) => !idsBase.has(item.id));
    return [...novos, ...listaBase];
  };

  useEffect(() => {
    setAgendamentos(mesclarReservasMemoria(nicho, preset.agendamentosHoje));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nicho]);

  const PASSOS_GUIA: Array<{
    aba: AbaDemoPainel;
    titulo: string;
    descricao: string;
    scrollId?: string;
  }> = useMemo(
    () => [
      {
        aba: 'agenda',
        titulo: '1. Agenda & Reservas Sincronizadas',
        descricao:
          'Reservas confirmadas na vitrine do cliente aparecem aqui na hora. Clique em Concluir para atualizar o CRM.',
      },
      {
        aba: 'especialidade',
        titulo: `2. Módulo ${preset.rotulo}`,
        descricao:
          'Acesse fichas, mapas ou prontuários específicos do segmento sem sair da rotina de atendimento.',
      },
      {
        aba: 'kanban',
        titulo: `3. CRM Kanban Automático (${dict.clientePlural})`,
        descricao:
          'Acompanhe retornos, comparecimento e mova cards entre etapas manualmente sempre que precisar.',
      },
      {
        aba: 'especialidade',
        titulo: '4. Secretária IA & Serviços',
        descricao:
          'Ajuste o tom da assistente no WhatsApp e organize durações padronizadas de 15, 30, 45 ou 60 minutos.',
        scrollId: 'config-ia-demo',
      },
    ],
    [preset.rotulo, dict.clientePlural]
  );

  const irParaPassoGuia = (indice: number) => {
    const limitado = Math.max(0, Math.min(PASSOS_GUIA.length - 1, indice));
    setPassoGuia(limitado);
    const passo = PASSOS_GUIA[limitado];
    setAba(passo.aba);
    if (passo.scrollId && typeof window !== 'undefined') {
      setTimeout(() => {
        document.getElementById(passo.scrollId!)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  };

  const trocarNicho = (novoNicho: DemoNichoId, atualizarUrl = true) => {
    const novo = obterPresetDemoNicho(novoNicho);
    setNicho(novoNicho);
    setDadosAtuais(novo);
    setAgendamentos(mesclarReservasMemoria(novoNicho, novo.preset.agendamentosHoje));
    setClientes(novo.preset.clientes);
    setServicos(novo.preset.servicos);
    setConfigIa(novo.preset.configIa);
    setModuloClienteAtivo(null);
    setAvisoSimulado(null);
    setPopoverAberto(false);
    if (atualizarUrl && typeof window !== 'undefined') {
      window.history.replaceState(null, '', `/demo/painel?nicho=${novoNicho}`);
    }
  };

  useEffect(() => {
    if (!nichoUrlRaw) return;
    const { nicho: resolvido, foiInformado } = resolverNichoDemo(nichoUrlRaw, nichoInicial);
    if (foiInformado && resolvido !== nicho) {
      trocarNicho(resolvido, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nichoUrlRaw, nichoInicial]);

  useEffect(() => {
    if (!popoverAberto) return;
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setPopoverAberto(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPopoverAberto(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [popoverAberto]);

  const adicionarServicoDemo = (e: React.FormEvent) => {
    e.preventDefault();
    const nome = novoServicoNome.trim();
    if (!nome) return;
    const precoNum = Math.max(0, Number(novoServicoPreco.replace(',', '.')) || 0);
    const novo: DemoServicoItem = {
      id: `demo-srv-${Date.now()}`,
      nome,
      duracaoMinutos: novoServicoDuracao,
      intervaloMinutos: Math.max(0, Math.min(30, novoServicoIntervalo)),
      preco: precoNum,
      ativo: true,
    };
    setServicos((prev) => [novo, ...prev]);
    setNovoServicoNome('');
    setAvisoSimulado(
      `Serviço "${nome}" (${novoServicoDuracao} min) adicionado apenas na simulação em memória.`
    );
  };

  const alternarServicoDemo = (id: string) => {
    setServicos((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ativo: !s.ativo } : s))
    );
  };

  const salvarConfigIaDemo = (e: React.FormEvent) => {
    e.preventDefault();
    setAvisoSimulado(
      `Assistente "${configIa.nomeAssistente || 'Secretária IA'}" e base de conhecimento salvas na simulação em memória.`
    );
  };

  const concluirAgendamentoDemo = (ag: DemoAgendamentoItem) => {
    setAgendamentos((prev) =>
      prev.map((item) =>
        item.id === ag.id ? { ...item, status: 'concluido' } : item
      )
    );

    const nomeBase = ag.clienteNome.split(' (')[0];
    setClientes((prev) =>
      prev.map((c) => {
        if (c.nome !== nomeBase) return c;
        const novasVisitas = c.visitas + 1;
        return {
          ...c,
          visitas: novasVisitas,
          etapa: novasVisitas >= 2 ? 'fidelizado' : 'atendido',
        };
      })
    );

    if (nicho === 'psicologia') {
      setAvisoSimulado(
        'Sessão concluída na simulação: Kanban atualizado e pedido de avaliação pública bloqueado automaticamente (sigilo LGPD/CRP).'
      );
    } else {
      setAvisoSimulado(
        `${dict.agendamentoSingular} de ${ag.clienteNome} concluído na simulação: card movido no Kanban sem disparo real de WhatsApp.`
      );
    }
  };

  const moverEtapaKanbanDemo = (
    clienteId: string,
    novaEtapa: DemoClienteKanban['etapa']
  ) => {
    setClientes((prev) =>
      prev.map((c) => (c.id === clienteId ? { ...c, etapa: novaEtapa } : c))
    );
    setAvisoSimulado(
      `Card movido para "${dict.etapasKanban[novaEtapa]}" apenas na simulação em memória.`
    );
  };

  const totalClientesPorEtapa = useMemo(() => {
    const mapa: Record<string, DemoClienteKanban[]> = {
      lead: [],
      agendado: [],
      atendido: [],
      no_show: [],
      fidelizado: [],
    };
    for (const c of clientes) {
      mapa[c.etapa]?.push(c);
    }
    return mapa;
  }, [clientes]);

  const whatsAppComercialUrl = useMemo(
    () =>
      getFlowAgendaWhatsAppUrl(
        `Olá! Testei o Demo Mode do FlowAgenda no nicho de ${preset.rotulo} e quero conversar sobre a implantação.`
      ),
    [preset.rotulo]
  );

  const NicheIcon = getNicheIcon(nicho);
  const clienteDestaque = clientes[0] ?? null;

  return (
    <div
      className={`min-h-screen overflow-x-hidden ${OPCAO2_CLASSES.darkPageShell}`}
      style={{ fontFamily: OPCAO2_TOKENS.typography.sans }}
    >
      {/* Cabeçalho Único Compacto */}
      <header className="border-b border-[#4C566A] bg-[#242933] sticky top-0 z-40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-lg border border-[#4C566A] bg-[#3B4252] px-2.5 py-1.5 text-xs font-semibold text-[#D8DEE9] hover:bg-[#434C5E] transition-colors shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Site</span>
            </Link>
            <BrandLogo variant="sm" showText={false} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p
                  className="text-sm sm:text-base font-bold text-[#ECEFF4] truncate"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  {preset.nomeEstabelecimento}
                </p>
                <span className="hidden md:inline-flex items-center gap-1 rounded-full border border-[#A3BE8C]/40 bg-[#A3BE8C]/12 px-2 py-0.5 text-[10px] font-semibold text-[#A3BE8C] shrink-0">
                  ● Demo em memória
                </span>

                {/* Seletor Discreto de Nicho com Popover Flutuante */}
                <div ref={popoverRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setPopoverAberto((prev) => !prev)}
                    aria-expanded={popoverAberto}
                    aria-haspopup="menu"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#4C566A] bg-[#3B4252] px-2.5 py-1 text-[11px] font-semibold text-[#88C0D0] hover:bg-[#434C5E] transition-colors cursor-pointer"
                  >
                    <NicheIcon className="h-3 w-3 shrink-0" />
                    <span className="hidden sm:inline text-[#D8DEE9]/75 font-medium">Nicho:</span>
                    <span>{preset.rotulo}</span>
                    <ChevronDown
                      className={`h-3 w-3 transition-transform ${popoverAberto ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {popoverAberto && (
                    <div
                      role="menu"
                      aria-label="Selecionar segmento de demonstração"
                      className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 z-50 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-[#4C566A] bg-[#3B4252] p-2 shadow-2xl"
                    >
                      <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#D8DEE9]/70">
                        Trocar segmento
                      </div>
                      <div className="mt-1 grid grid-cols-2 gap-1.5">
                        {DEMO_NICHOS_LISTA.map((item) => {
                          const ativo = nicho === item.id;
                          const ItemIcon = getNicheIcon(item.id);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              role="menuitem"
                              onClick={() => trocarNicho(item.id)}
                              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                                ativo
                                  ? 'border border-[#88C0D0] bg-[#2E3440] text-[#88C0D0]'
                                  : 'border border-transparent bg-[#2E3440]/60 text-[#ECEFF4] hover:bg-[#434C5E]'
                              }`}
                            >
                              <ItemIcon className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">{item.rotulo}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <p className="text-[11px] text-[#D8DEE9]/70 truncate">
                Segmento: {preset.rotulo} • Sem gravação no banco
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!guiaAberto && (
              <button
                type="button"
                onClick={() => {
                  setGuiaAberto(true);
                  irParaPassoGuia(0);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D99B72]/50 bg-[#3B4252] px-2.5 py-1.5 text-[11px] font-semibold text-[#FCE9D8] hover:bg-[#434C5E] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Guia (4 passos)</span>
              </button>
            )}
            <a
              href={whatsAppComercialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center gap-1.5 rounded-lg border border-[#4C566A] bg-[#3B4252] px-3 py-1.5 text-xs font-semibold text-[#ECEFF4] hover:bg-[#434C5E] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#88C0D0]" />
              <span>(31) 98413-9736</span>
            </a>
            <Link
              href={`/demo?nicho=${nicho}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#4C566A] bg-[#3B4252] px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-[#ECEFF4] hover:bg-[#434C5E] transition-colors whitespace-nowrap"
            >
              <span className="sm:hidden">Visão PIN</span>
              <span className="hidden sm:inline">Visão do Cliente (PIN)</span>
            </Link>
            <Link
              href="/#planos"
              className={OPCAO2_CLASSES.peachCta}
            >
              <span>Ativar Plano</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 space-y-4 ${guiaAberto ? 'pb-48 sm:pb-12' : 'pb-10'}`}>
        {avisoSimulado && (
          <div
            role="status"
            className="flex items-center justify-between gap-2 rounded-xl border border-[#88C0D0]/50 bg-[#3B4252] px-4 py-2 text-xs font-medium text-[#88C0D0]"
          >
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>{avisoSimulado}</span>
            </span>
            <button
              type="button"
              onClick={() => setAvisoSimulado(null)}
              className="text-[#D8DEE9]/70 hover:text-[#ECEFF4] text-xs"
              aria-label="Fechar aviso"
            >
              ✕
            </button>
          </div>
        )}

        {/* Grade Unificada de 3 KPIs Compacta */}
        <section
          aria-label="Indicadores simulados"
          className="grid grid-cols-1 sm:grid-cols-3 rounded-xl border border-[#4C566A] bg-[#3B4252] divide-y sm:divide-y-0 sm:divide-x divide-[#4C566A]"
        >
          <div className="p-3.5 sm:px-5 sm:py-3.5 space-y-1">
            <div className="flex items-center justify-between text-[11px] text-[#D8DEE9]/75">
              <span>Faturamento (Mês)</span>
              <DollarSign className="h-3.5 w-3.5 text-[#A3BE8C]" />
            </div>
            <p className="text-lg sm:text-xl font-bold tracking-tight tabular-nums text-[#ECEFF4]">
              {formatBRL(preset.faturamentoMes)}
            </p>
          </div>

          <div className="p-3.5 sm:px-5 sm:py-3.5 space-y-1">
            <div className="flex items-center justify-between text-[11px] text-[#D8DEE9]/75">
              <span>{dict.agendamentoPlural} / Mês</span>
              <Calendar className="h-3.5 w-3.5 text-[#88C0D0]" />
            </div>
            <p className="text-lg sm:text-xl font-bold tracking-tight tabular-nums text-[#ECEFF4]">
              {preset.agendamentosMes}
            </p>
          </div>

          <div className="p-3.5 sm:px-5 sm:py-3.5 space-y-1">
            <div className="flex items-center justify-between text-[11px] text-[#D8DEE9]/75">
              <span>Comparecimento &amp; Economia IA</span>
              <TrendingUp className="h-3.5 w-3.5 text-[#A3BE8C]" />
            </div>
            <div className="flex items-baseline gap-2.5">
              <p className="text-lg sm:text-xl font-bold tracking-tight tabular-nums text-[#A3BE8C]">
                {preset.comparecimentoPct}%
              </p>
              <span className="text-xs font-medium text-[#EBCB8B] tabular-nums">
                • {preset.horasEconomizadas}h IA/mês
              </span>
            </div>
          </div>
        </section>

        {/* Hero Navigation de 3 Cards Flutuantes Retangulares */}
        <nav aria-label="Navegação principal do painel" className="space-y-2.5">
          <div className="flex md:grid md:grid-cols-3 gap-3.5 overflow-x-auto md:overflow-visible pb-1.5 md:pb-0 snap-x snap-mandatory">
            {[
              {
                id: 'agenda' as AbaDemoPainel,
                pilar: 'PILAR 01 • OPERAÇÃO',
                titulo: '1. Agenda & Atendimentos',
                micro: `${agendamentos.length} horários hoje • ${agendamentos.filter((a) => a.status === 'confirmado').length} reservas PIN`,
                icon: Calendar,
              },
              {
                id: 'kanban' as AbaDemoPainel,
                pilar: 'PILAR 02 • FUNIL IA',
                titulo: '2. CRM Kanban Automático',
                micro: `${clientes.length} leads ativos • 4 etapas`,
                icon: Users,
              },
              {
                id: 'especialidade' as AbaDemoPainel,
                pilar: 'PILAR 03 • PRONTUÁRIO',
                titulo: `3. Módulo ${preset.rotulo} & Config`,
                micro: `${servicos.length} serviços • ficha & IA`,
                icon: NicheIcon,
              },
            ].map((card) => {
              const Icon = card.icon;
              const ativa = aba === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setAba(card.id)}
                  className={`relative overflow-hidden text-left rounded-xl border min-h-[82px] px-4 py-3 flex flex-col justify-between transition-all cursor-pointer shrink-0 min-w-[268px] md:min-w-0 snap-start backdrop-blur-sm ${
                    ativa
                      ? 'bg-[linear-gradient(135deg,rgba(252,233,216,0.24),rgba(244,211,184,0.11))] border-[#F4D3B8] -translate-y-0.5 shadow-[0_12px_24px_-8px_rgba(0,0,0,0.45)]'
                      : 'bg-[linear-gradient(135deg,rgba(252,233,216,0.13),rgba(244,211,184,0.05))] border-[rgba(244,211,184,0.24)] hover:border-[#F4D3B8]/50'
                  }`}
                >
                  {ativa && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#FCE9D8] via-[#F4D3B8] to-[#D99B72]"
                    />
                  )}
                  <div className="flex items-center justify-between gap-2 whitespace-nowrap">
                    <span
                      className={`text-[10px] font-bold tracking-[0.14em] uppercase ${
                        ativa ? 'text-[#FCE9D8]' : 'text-[#E5D4C3]/75'
                      }`}
                    >
                      {card.pilar}
                    </span>
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 ${
                        ativa ? 'text-[#FCE9D8]' : 'text-[#E5D4C3]/70'
                      }`}
                    />
                  </div>
                  <p
                    className={`text-sm font-bold whitespace-nowrap truncate mt-0.5 ${
                      ativa ? 'text-[#FFFDF9]' : 'text-[#FCE9D8]/90'
                    }`}
                  >
                    {card.titulo}
                  </p>
                  <p
                    className={`text-[11px] font-medium tabular-nums whitespace-nowrap mt-1 ${
                      ativa ? 'text-[#FCE9D8]' : 'text-[#E5D4C3]/70'
                    }`}
                  >
                    {card.micro}
                  </p>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Aba 1: Agenda de Hoje */}
        {aba === 'agenda' && (
          <section className="rounded-xl border border-[#4C566A] bg-[#3B4252] overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-4 border-b border-[#4C566A]">
              <div>
                <h2
                  className="text-base sm:text-lg font-bold text-[#ECEFF4]"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  Agenda de Hoje — {dict.agendamentoPlural}
                </h2>
                <p className="text-xs text-[#D8DEE9]/75 mt-0.5">
                  Conclua um atendimento para simular a movimentação automática no CRM Kanban.
                </p>
              </div>
              {nicho === 'psicologia' && (
                <span className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-md border border-[#EBCB8B]/40 bg-[#2E3440] px-2.5 py-1 text-[11px] font-medium text-[#EBCB8B]">
                  <Lock className="h-3 w-3" />
                  <span>Bloqueio ético de avaliação pública ativo</span>
                </span>
              )}
            </div>

            <div className="p-4 space-y-3 bg-[#2E3440]/50">
              {agendamentos.map((ag) => {
                const nomeBase = ag.clienteNome.split(' (')[0];
                const clienteRelacionado =
                  clientes.find((c) => c.nome === nomeBase) ?? clienteDestaque;
                return (
                  <div
                    key={ag.id}
                    className={OPCAO2_CLASSES.agendaRow}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 min-w-0">
                      <span className="font-mono tabular-nums text-xs font-extrabold text-[#2E3440] bg-[#88C0D0] rounded-xl px-3 py-1.5 border-t border-white/75 border-b border-[#5E81AC]/50 shadow-[0_2px_6px_rgba(46,52,64,0.18)] self-start sm:self-auto shrink-0">
                        {ag.horario}
                      </span>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-[#2E3440]">
                            {ag.clienteNome}
                          </h3>
                          <span
                            className={`rounded-lg border px-2.5 py-0.5 text-[11px] font-bold ${
                              ag.status === 'concluido'
                                ? 'border-[#2F6F4E]/30 bg-[#A3BE8C]/40 text-[#2E3440]'
                                : ag.status === 'confirmado'
                                ? 'border-[#5E81AC]/40 bg-[#88C0D0]/35 text-[#2E3440]'
                                : 'border-[#D08770]/50 bg-[#EBCB8B]/55 text-[#2E3440]'
                            }`}
                          >
                            {ag.status === 'concluido'
                              ? 'Concluído'
                              : ag.status === 'confirmado'
                              ? 'Confirmado c/ PIN'
                              : 'Aguardando PIN (10 min)'}
                          </span>
                        </div>
                        <p className="font-sans text-xs text-[#3B4252] tracking-normal leading-relaxed">
                          <span className="font-semibold text-[#2E3440]">{ag.servico}</span>
                          {' • '}
                          <span>{dict.profissionalSingular}: </span>
                          <span className="font-semibold text-[#2E3440]">
                            {ag.profissional}
                          </span>
                          {' • '}
                          <span className="font-sans tabular-nums font-bold text-[#2F6F4E]">
                            {formatBRL(ag.valor)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {atalhoPrincipalNicho.tipo === 'modal' && clienteRelacionado && (
                        <button
                          type="button"
                          onClick={() => setModuloClienteAtivo(clienteRelacionado)}
                          className={OPCAO2_CLASSES.darkButton}
                        >
                          <NicheIcon className="h-3.5 w-3.5 text-[#F4D3B8]" />
                          <span>{atalhoPrincipalNicho.rotulo}</span>
                        </button>
                      )}

                      {ag.status !== 'concluido' ? (
                        <button
                          type="button"
                          onClick={() => concluirAgendamentoDemo(ag)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#A3BE8C] px-3.5 py-1.5 text-xs font-bold text-[#2E3440] hover:bg-[#93b379] transition-colors cursor-pointer shadow-sm"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Concluir</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#A3BE8C]/35 px-2.5 py-1 text-xs font-bold text-[#2E3440]">
                          <Check className="h-3.5 w-3.5 text-[#2F6F4E]" />
                          <span>Finalizado</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Aba 2: CRM Kanban Automático (4 Colunas Unificadas em Degradê Pêssego/Areia) */}
        {aba === 'kanban' && (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {COLUNAS_KANBAN_4.map((col, colIdx) => {
              const lista = col.etapas.flatMap(
                (etapa) => totalClientesPorEtapa[etapa] || []
              );
              const proximaCol = COLUNAS_KANBAN_4[colIdx + 1];
              return (
                <div
                  key={col.id}
                  className={OPCAO2_CLASSES.kanbanColumn}
                >
                  <div className="flex items-center justify-between border-b border-[#DFD2BA] pb-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: col.cor }}
                      />
                      <h2 className="text-xs font-bold text-[#2E3440] whitespace-nowrap truncate">
                        {col.titulo}
                      </h2>
                    </div>
                    <span className="rounded-md border border-[#DFD2BA] bg-[#FFFDF9] px-2 py-0.5 font-mono tabular-nums text-[11px] font-bold text-[#2E3440] shrink-0">
                      {lista.length}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {lista.length === 0 ? (
                      <p className="text-xs text-[#4C566A] py-4 text-center">
                        Nenhum card nesta etapa
                      </p>
                    ) : (
                      lista.map((c) => (
                        <div
                          key={c.id}
                          className={OPCAO2_CLASSES.kanbanCard}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2E3440] truncate">
                                {c.nome}
                              </h3>
                              <p className="text-[11px] font-mono tabular-nums text-[#4C566A]">
                                {c.telefone}
                              </p>
                            </div>
                            <span className="rounded border border-[#D99B72]/50 bg-[#FCE9D8] px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-[#2E3440] whitespace-nowrap shrink-0">
                              {c.visitas}x
                            </span>
                          </div>

                          <p className="text-xs text-[#3B4252] leading-snug">
                            {c.detalheNicho}
                          </p>

                          <div className="flex flex-wrap gap-1">
                            {c.tags.map((t) => (
                              <span
                                key={t}
                                className="rounded border border-[#DFD2BA] bg-[#FBF2E8] px-1.5 py-0.5 text-[10px] font-semibold text-[#4C566A] whitespace-nowrap"
                              >
                                {t}
                              </span>
                            ))}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <select
                              aria-label={`Mover ${c.nome} de etapa`}
                              value={c.etapa}
                              onChange={(e) =>
                                moverEtapaKanbanDemo(
                                  c.id,
                                  e.target.value as DemoClienteKanban['etapa']
                                )
                              }
                              className="flex-1 min-w-0 rounded-md border border-[#DFD2BA] bg-[#FFFFFF] px-2 py-1.5 text-[11px] font-medium text-[#2E3440]"
                            >
                              {COLUNAS_KANBAN_4.map((opt) => (
                                <option key={opt.id} value={opt.id}>
                                  {opt.titulo}
                                </option>
                              ))}
                            </select>

                            {proximaCol && (
                              <button
                                type="button"
                                onClick={() =>
                                  moverEtapaKanbanDemo(c.id, proximaCol.id)
                                }
                                title={`Avançar para ${proximaCol.titulo}`}
                                className="rounded-md border border-[#4C566A] bg-[#2E3440] px-2.5 py-1.5 text-[11px] font-semibold text-[#ECEFF4] hover:bg-[#3B4252] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                              >
                                Avançar &rarr;
                              </button>
                            )}
                          </div>

                          {atalhoPrincipalNicho.tipo === 'modal' && (
                            <button
                              type="button"
                              onClick={() => setModuloClienteAtivo(c)}
                              className={`w-full ${OPCAO2_CLASSES.peachCta}`}
                            >
                              <NicheIcon className="h-3.5 w-3.5" />
                              <span className="truncate">{atalhoPrincipalNicho.rotulo}</span>
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* Aba 3: Módulo Especializado do Nicho, Serviços & Secretária IA (Opção 2) */}
        {aba === 'especialidade' && (
          <div className="space-y-5">
            <section className="rounded-2xl border border-[#DFD2BA] bg-gradient-to-b from-[#FBF2E8] to-[#F3EAD8] p-5 sm:p-6 space-y-5 shadow-sm text-[#2E3440]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DFD2BA] pb-4">
                <div className="space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D99B72]/60 bg-[#FCE9D8] px-3 py-0.5 text-[11px] font-bold text-[#2E3440] whitespace-nowrap">
                    <NicheIcon className="h-3.5 w-3.5 text-[#B45309]" />
                    <span>{dict.historicoLabel}</span>
                  </span>
                  <h2
                    className="text-base sm:text-xl font-bold text-[#2E3440]"
                    style={{ fontFamily: OPCAO2_TOKENS.typography.display }}
                  >
                    {preset.destaqueEspecialidade.titulo}
                  </h2>
                  <p className="text-xs text-[#4C566A]">
                    {preset.destaqueEspecialidade.subtitulo}
                  </p>
                </div>

                {atalhoPrincipalNicho.tipo === 'modal' && clienteDestaque ? (
                  <button
                    type="button"
                    onClick={() => setModuloClienteAtivo(clienteDestaque)}
                    className={OPCAO2_CLASSES.darkButton}
                  >
                    <NicheIcon className="h-4 w-4 text-[#F4D3B8]" />
                    <span>
                      {atalhoPrincipalNicho.rotulo} ({clienteDestaque.nome})
                    </span>
                  </button>
                ) : (
                  <Link
                    href={`/demo?nicho=${nicho}`}
                    className={OPCAO2_CLASSES.darkButton}
                  >
                    <Scissors className="h-4 w-4 text-[#F4D3B8]" />
                    <span>Testar Fluxo com PIN</span>
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {preset.destaqueEspecialidade.itens.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-[#E5D5C3] bg-[#FFFDF9] p-4 space-y-1.5 shadow-sm"
                  >
                    <h3 className="text-xs font-bold text-[#2E3440]">{item.label}</h3>
                    <p
                      className={`text-xs font-semibold ${
                        item.status === 'alerta'
                          ? 'text-[#B45309]'
                          : item.status === 'destaque'
                          ? 'text-[#3B628F]'
                          : 'text-[#2F6F4E]'
                      }`}
                    >
                      {item.valor}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Catálogo de Serviços Recolhível */}
            <section className="rounded-2xl border border-[#DFD2BA] bg-gradient-to-b from-[#FBF2E8] to-[#F3EAD8] overflow-hidden shadow-sm text-[#2E3440]">
              <button
                type="button"
                onClick={() => setCatalogoAberto((prev) => !prev)}
                aria-expanded={catalogoAberto}
                className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#FCE9D8]/50 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <h2
                    className="text-sm sm:text-base font-bold text-[#2E3440]"
                    style={{ fontFamily: OPCAO2_TOKENS.typography.display }}
                  >
                    Catálogo de Serviços — {preset.rotulo} ({servicos.length})
                  </h2>
                  <p className="text-xs text-[#4C566A] mt-0.5">
                    Durações padronizadas em 15, 30, 45 ou 60 minutos + intervalo de preparo.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D99B72]/60 bg-[#FFFDF9] px-3 py-1.5 text-xs font-bold text-[#2E3440] whitespace-nowrap shrink-0 shadow-sm">
                  <span>{catalogoAberto ? 'Recolher' : 'Expandir'}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${catalogoAberto ? 'rotate-180' : ''}`}
                  />
                </span>
              </button>

              {catalogoAberto && (
                <div className="p-5 sm:p-6 pt-3 space-y-5 border-t border-[#DFD2BA]">

            <form
              onSubmit={adicionarServicoDemo}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 rounded-xl border border-[#E5D5C3] bg-[#FFFDF9] p-4 shadow-sm"
            >
              <div className="lg:col-span-2 space-y-1">
                <label className="block text-[11px] font-bold text-[#2E3440]">
                  Nome do Serviço
                </label>
                <input
                  type="text"
                  value={novoServicoNome}
                  onChange={(e) => setNovoServicoNome(e.target.value)}
                  placeholder="Ex.: Retorno Preventivo"
                  className="w-full rounded-lg border border-[#DFD2BA] bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#2E3440] placeholder:text-[#4C566A]/55 focus:outline-none focus:border-[#C25E2E]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-[#2E3440]">
                  Duração (min)
                </label>
                <select
                  aria-label="Duração do serviço em minutos"
                  value={novoServicoDuracao}
                  onChange={(e) =>
                    setNovoServicoDuracao(Number(e.target.value) as 15 | 30 | 45 | 60)
                  }
                  className="w-full rounded-lg border border-[#DFD2BA] bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#2E3440] focus:outline-none focus:border-[#C25E2E]"
                >
                  <option value={15}>15 minutos</option>
                  <option value={30}>30 minutos</option>
                  <option value={45}>45 minutos</option>
                  <option value={60}>60 minutos</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-[#2E3440]">
                  Preço (R$) e Buffer
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={0}
                    step="1"
                    value={novoServicoPreco}
                    onChange={(e) => setNovoServicoPreco(e.target.value)}
                    aria-label="Preço em reais"
                    className="w-full rounded-lg border border-[#DFD2BA] bg-[#FFFFFF] px-2.5 py-1.5 text-xs tabular-nums text-[#2E3440] focus:outline-none focus:border-[#C25E2E]"
                  />
                  <input
                    type="number"
                    min={0}
                    max={30}
                    step="5"
                    value={novoServicoIntervalo}
                    onChange={(e) => setNovoServicoIntervalo(Number(e.target.value))}
                    aria-label="Intervalo em minutos"
                    title="Intervalo de preparo (min)"
                    className="w-16 rounded-lg border border-[#DFD2BA] bg-[#FFFFFF] px-2 py-1.5 text-xs tabular-nums text-[#2E3440] focus:outline-none focus:border-[#C25E2E]"
                  />
                </div>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className={`w-full ${OPCAO2_CLASSES.peachCta}`}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Adicionar na Simulação</span>
                </button>
              </div>
            </form>

            <div className="divide-y divide-[#E5D5C3] rounded-xl border border-[#E5D5C3] bg-[#FFFDF9] overflow-hidden shadow-sm">
              {servicos.map((srv) => (
                <div
                  key={srv.id}
                  className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#FBF2E8]/60 transition-colors"
                >
                  <div className="space-y-0.5">
                    <h3 className="text-xs font-bold text-[#2E3440]">{srv.nome}</h3>
                    <p className="text-[11px] text-[#4C566A] tabular-nums">
                      Duração: {srv.duracaoMinutos} min • Intervalo: {srv.intervaloMinutos} min • Valor:{' '}
                      <span className="font-mono font-bold text-[#2F6F4E]">
                        {formatBRL(srv.preco)}
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => alternarServicoDemo(srv.id)}
                    className={`self-start sm:self-auto rounded-full border px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      srv.ativo
                        ? 'border-[#D99B72] bg-[#FCE9D8] text-[#2E3440]'
                        : 'border-[#D8DEE9] bg-[#ECEFF4] text-[#4C566A]'
                    }`}
                  >
                    {srv.ativo ? 'Ativo na Vitrine' : 'Pausado'}
                  </button>
                </div>
              ))}
            </div>
                </div>
              )}
            </section>

            {/* Secretária IA 24/7 & Configurações */}
            <section
              id="config-ia-demo"
              className="rounded-2xl border border-[#DFD2BA] bg-gradient-to-b from-[#FBF2E8] to-[#F3EAD8] p-5 sm:p-6 space-y-5 scroll-mt-20 shadow-sm text-[#2E3440]"
            >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#DFD2BA] pb-4">
              <div>
                <h2
                  className="text-base sm:text-lg font-bold text-[#2E3440]"
                  style={{ fontFamily: OPCAO2_TOKENS.typography.display }}
                >
                  Secretária Virtual 24/7 &amp; Reputação Google
                </h2>
                <p className="text-xs text-[#4C566A] mt-0.5">
                  Personalize o nome da assistente no WhatsApp e a base de conhecimento do seu negócio.
                </p>
              </div>
              <span className="self-start sm:self-auto rounded-full border border-[#D99B72]/60 bg-[#FFFDF9] px-3 py-1 text-[11px] font-bold text-[#2E3440] whitespace-nowrap">
                Simulação local em memória
              </span>
            </div>

            <form onSubmit={salvarConfigIaDemo} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#2E3440]">
                    Nome da Assistente Virtual (WhatsApp)
                  </label>
                  <input
                    type="text"
                    value={configIa.nomeAssistente}
                    onChange={(e) =>
                      setConfigIa((prev) => ({ ...prev, nomeAssistente: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#DFD2BA] bg-[#FFFDF9] px-3 py-2 text-xs text-[#2E3440] focus:outline-none focus:border-[#C25E2E]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#2E3440]">
                    Horário de Funcionamento Exibido
                  </label>
                  <input
                    type="text"
                    value={configIa.horarioAtendimento}
                    onChange={(e) =>
                      setConfigIa((prev) => ({
                        ...prev,
                        horarioAtendimento: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#DFD2BA] bg-[#FFFDF9] px-3 py-2 text-xs text-[#2E3440] focus:outline-none focus:border-[#C25E2E]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#2E3440]">
                  Base de Conhecimento do Negócio (Regras, Endereço e Formas de Pagamento)
                </label>
                <textarea
                  rows={3}
                  value={configIa.baseConhecimento}
                  onChange={(e) =>
                    setConfigIa((prev) => ({ ...prev, baseConhecimento: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#DFD2BA] bg-[#FFFDF9] px-3 py-2 text-xs text-[#2E3440] focus:outline-none focus:border-[#C25E2E]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#2E3440]">
                  Link de Avaliação no Google Meu Negócio
                </label>
                {nicho === 'psicologia' ? (
                  <div className="flex items-center gap-2 rounded-xl border border-[#D99B72] bg-[#FFFDF9] px-3 py-2.5 text-xs font-medium text-[#B45309]">
                    <Lock className="h-4 w-4 shrink-0" />
                    <span>
                      Bloqueado automaticamente no nicho Psicologia para preservação do sigilo profissional (CRP / LGPD).
                    </span>
                  </div>
                ) : (
                  <input
                    type="url"
                    value={configIa.googleReviewUrl}
                    onChange={(e) =>
                      setConfigIa((prev) => ({
                        ...prev,
                        googleReviewUrl: e.target.value,
                      }))
                    }
                    placeholder="https://g.page/r/..."
                    className="w-full rounded-xl border border-[#DFD2BA] bg-[#FFFDF9] px-3 py-2 text-xs text-[#2E3440] focus:outline-none focus:border-[#C25E2E]"
                  />
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className={OPCAO2_CLASSES.peachCta}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Salvar Configurações (Modo Demo)</span>
                </button>
              </div>
            </form>
            </section>
          </div>
        )}
      </main>

      {/* Modais Especializados Reais em Modo Demo Isolado (100% em memória) */}
      {moduloClienteAtivo && nicho === 'dentista' && (
        <OdontogramaModal
          isOpen={true}
          onClose={() => setModuloClienteAtivo(null)}
          lojistaId="demo-lojista"
          clienteId={moduloClienteAtivo.id}
          clienteNome={moduloClienteAtivo.nome}
          demoMode={true}
          demoInitialData={
            odontoPorCliente[moduloClienteAtivo.id] ??
            DEMO_MODULO_DADOS_INICIAIS.odontograma
          }
          onDemoSave={(payload) => {
            setOdontoPorCliente((prev) => ({
              ...prev,
              [moduloClienteAtivo.id]: payload,
            }));
            setAvisoSimulado(
              `Odontograma FDI de ${moduloClienteAtivo.nome} atualizado na simulação em memória.`
            );
          }}
        />
      )}

      {moduloClienteAtivo && nicho === 'clinica_estetica' && (
        <MapaEsteticoModal
          isOpen={true}
          onClose={() => setModuloClienteAtivo(null)}
          lojistaId="demo-lojista"
          clienteId={moduloClienteAtivo.id}
          clienteNome={moduloClienteAtivo.nome}
          demoMode={true}
          demoInitialData={
            esteticaPorCliente[moduloClienteAtivo.id] ??
            DEMO_MODULO_DADOS_INICIAIS.mapaEstetico
          }
          onDemoSave={(payload) => {
            setEsteticaPorCliente((prev) => ({
              ...prev,
              [moduloClienteAtivo.id]: payload,
            }));
            setAvisoSimulado(
              `Mapa estético de ${moduloClienteAtivo.nome} atualizado na simulação em memória.`
            );
          }}
        />
      )}

      {moduloClienteAtivo && nicho === 'psicologia' && (
        <ProntuarioPsicoModal
          isOpen={true}
          onClose={() => setModuloClienteAtivo(null)}
          lojistaId="demo-lojista"
          clienteId={moduloClienteAtivo.id}
          clienteNome={moduloClienteAtivo.nome}
          demoMode={true}
          demoInitialData={
            psicoPorCliente[moduloClienteAtivo.id] ??
            DEMO_MODULO_DADOS_INICIAIS.prontuarioPsico
          }
          onDemoSave={(payload) => {
            setPsicoPorCliente((prev) => ({
              ...prev,
              [moduloClienteAtivo.id]: payload,
            }));
            setAvisoSimulado(
              `Prontuário de ${moduloClienteAtivo.nome} atualizado apenas na simulação (sigilo LGPD).`
            );
          }}
        />
      )}

      {moduloClienteAtivo && nicho === 'pet_shop' && (
        <PetsManagerModal
          isOpen={true}
          onClose={() => setModuloClienteAtivo(null)}
          lojistaId="demo-lojista"
          clienteId={moduloClienteAtivo.id}
          clienteNome={moduloClienteAtivo.nome}
          demoMode={true}
          demoInitialPets={
            petsPorCliente[moduloClienteAtivo.id] ??
            DEMO_MODULO_DADOS_INICIAIS.pets
          }
          onDemoChange={(pets) => {
            setPetsPorCliente((prev) => ({
              ...prev,
              [moduloClienteAtivo.id]: pets,
            }));
            setAvisoSimulado(
              `Lista de pets de ${moduloClienteAtivo.nome} atualizada na simulação em memória.`
            );
          }}
        />
      )}

      {moduloClienteAtivo && nicho === 'podologia' && (
        <FichaPodologicaModal
          isOpen={true}
          onClose={() => setModuloClienteAtivo(null)}
          lojistaId="demo-lojista"
          clienteId={moduloClienteAtivo.id}
          clienteNome={moduloClienteAtivo.nome}
          demoMode={true}
          demoInitialData={
            podologiaPorCliente[moduloClienteAtivo.id] ??
            DEMO_MODULO_DADOS_INICIAIS.fichaPodologica
          }
          onDemoSave={(payload) => {
            setPodologiaPorCliente((prev) => ({
              ...prev,
              [moduloClienteAtivo.id]: payload,
            }));
            setAvisoSimulado(
              `Ficha podológica de ${moduloClienteAtivo.nome} atualizada na simulação em memória.`
            );
          }}
        />
      )}

      {/* Guia Interativo em 4 Passos (Coachmarks Nord Dark) */}
      {guiaAberto && PASSOS_GUIA[passoGuia] && (
        <aside
          aria-label="Guia interativo em 4 passos"
          className="fixed bottom-3 inset-x-3 sm:inset-x-auto sm:bottom-4 sm:right-4 z-40 sm:w-80 rounded-2xl border border-[#88C0D0]/60 bg-[#3B4252] p-4 text-[#ECEFF4] shadow-[0_18px_36px_-10px_rgba(0,0,0,0.65)] space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#88C0D0] tabular-nums">
              Guia Rápido • {passoGuia + 1} de 4
            </span>
            <button
              type="button"
              onClick={() => setGuiaAberto(false)}
              className="text-xs text-[#D8DEE9]/70 hover:text-[#ECEFF4] px-1.5 py-0.5 rounded hover:bg-[#434C5E] transition-colors cursor-pointer"
              aria-label="Fechar guia"
            >
              ✕
            </button>
          </div>

          <div className="space-y-1">
            <h3 className="text-sm font-bold text-[#ECEFF4]">
              {PASSOS_GUIA[passoGuia].titulo}
            </h3>
            <p className="text-xs text-[#D8DEE9]/85 leading-relaxed">
              {PASSOS_GUIA[passoGuia].descricao}
            </p>
          </div>

          <div className="grid grid-cols-4 gap-1">
            {PASSOS_GUIA.map((p, idx) => (
              <button
                key={`${p.aba}-${idx}`}
                type="button"
                onClick={() => irParaPassoGuia(idx)}
                aria-label={`Ir para passo ${idx + 1}`}
                className={`h-1.5 rounded-full transition-colors cursor-pointer ${
                  idx <= passoGuia ? 'bg-[#88C0D0]' : 'bg-[#2E3440]'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => setGuiaAberto(false)}
              className="text-[11px] font-medium text-[#D8DEE9]/70 hover:text-[#ECEFF4] transition-colors cursor-pointer"
            >
              Pular guia
            </button>
            <div className="flex items-center gap-1.5">
              {passoGuia > 0 && (
                <button
                  type="button"
                  onClick={() => irParaPassoGuia(passoGuia - 1)}
                  className="rounded-lg border border-[#4C566A] bg-[#2E3440] px-2.5 py-1.5 text-xs font-semibold text-[#ECEFF4] hover:bg-[#434C5E] transition-colors cursor-pointer"
                >
                  Anterior
                </button>
              )}
              {passoGuia < PASSOS_GUIA.length - 1 ? (
                <button
                  type="button"
                  onClick={() => irParaPassoGuia(passoGuia + 1)}
                  className={OPCAO2_CLASSES.peachCta}
                >
                  Próximo
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setGuiaAberto(false)}
                  className={OPCAO2_CLASSES.peachCta}
                >
                  Concluir
                </button>
              )}
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
