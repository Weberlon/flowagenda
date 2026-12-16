'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Calendar,
  Clock,
  CheckCircle2,
  User,
  Lock,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Scissors,
  Stethoscope,
  Footprints,
  Brain,
  PawPrint,
  PenTool,
  ChevronDown,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { VitrineEsteticaDemo } from '@/components/demo/VitrineEsteticaDemo';
import { VitrineOdontologiaDemo } from '@/components/demo/VitrineOdontologiaDemo';
import { VitrineBarbeariaDemo } from '@/components/demo/VitrineBarbeariaDemo';
import { VitrinePetShopDemo } from '@/components/demo/VitrinePetShopDemo';
import { VitrinePsicologiaDemo } from '@/components/demo/VitrinePsicologiaDemo';
import { VitrinePodologiaDemo } from '@/components/demo/VitrinePodologiaDemo';
import { OPCAO2_CLASSES, OPCAO2_TOKENS } from '@/lib/theme-opcao2';
import {
  DEMO_NICHOS_LISTA,
  obterImagemNichoDemo,
  obterPresetDemoNicho,
  resolverNichoDemo,
  salvarReservaDemoMemoria,
  type DemoNichoId,
} from '@/lib/demo-painel-data';

const HORARIOS_DEMO = ['09:30', '10:30', '14:00', '15:30', '17:00', '18:30'];

function formatarPrecoBRL(valor: number): string {
  if (valor <= 0) return 'Gratuito';
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

interface VisualNichoConfig {
  Icone: React.ComponentType<{ className?: string }>;
  itemLabel: string;
  pessoaLabel: string;
  pessoaPlaceholder: string;
  notaConfirmacao: string;
}

const VISUAL_POR_NICHO: Record<DemoNichoId, VisualNichoConfig> = {
  barbearia: {
    Icone: Scissors,
    itemLabel: 'serviço',
    pessoaLabel: 'Nome do cliente',
    pessoaPlaceholder: 'Ex: João Silva',
    notaConfirmacao:
      'Na vida real, o cliente recebe o lembrete automático 2h antes e o pedido de avaliação 5★ após o atendimento.',
  },
  salao_beleza: {
    Icone: Scissors,
    itemLabel: 'serviço',
    pessoaLabel: 'Nome da cliente',
    pessoaPlaceholder: 'Ex: Camila Souza',
    notaConfirmacao:
      'Na vida real, a cliente recebe o lembrete automático 2h antes e o pedido de avaliação 5★ após o atendimento.',
  },
  dentista: {
    Icone: Stethoscope,
    itemLabel: 'procedimento',
    pessoaLabel: 'Nome do paciente',
    pessoaPlaceholder: 'Ex: Marcos Andrade',
    notaConfirmacao:
      'Na vida real, o paciente recebe o lembrete automático 2h antes e o pedido de avaliação 5★ após o atendimento.',
  },
  clinica_estetica: {
    Icone: Sparkles,
    itemLabel: 'procedimento',
    pessoaLabel: 'Nome do paciente',
    pessoaPlaceholder: 'Ex: Juliana Mendes',
    notaConfirmacao:
      'Na vida real, o paciente recebe o lembrete automático 2h antes e o pedido de avaliação 5★ após o atendimento.',
  },
  podologia: {
    Icone: Footprints,
    itemLabel: 'procedimento',
    pessoaLabel: 'Nome do paciente',
    pessoaPlaceholder: 'Ex: Roberto Lima',
    notaConfirmacao:
      'Na vida real, o paciente recebe o lembrete automático 2h antes e o pedido de avaliação 5★ após o atendimento.',
  },
  psicologia: {
    Icone: Brain,
    itemLabel: 'procedimento',
    pessoaLabel: 'Nome do paciente',
    pessoaPlaceholder: 'Ex: Fernanda Costa',
    notaConfirmacao:
      'Na vida real, o paciente recebe apenas o lembrete administrativo discreto 2h antes, preservando o sigilo ético.',
  },
  pet_shop: {
    Icone: PawPrint,
    itemLabel: 'serviço',
    pessoaLabel: 'Tutor e Pet',
    pessoaPlaceholder: 'Ex: Marina (Tutora) e Thor (Pet)',
    notaConfirmacao:
      'Na vida real, o tutor recebe o lembrete automático 2h antes e o aviso assim que o pet estiver pronto.',
  },
  estudio_tatuagem: {
    Icone: PenTool,
    itemLabel: 'serviço',
    pessoaLabel: 'Nome do cliente',
    pessoaPlaceholder: 'Ex: Lucas Ferreira',
    notaConfirmacao:
      'Na vida real, o cliente recebe o lembrete automático 2h antes e orientações de cuidados pós-sessão.',
  },
};

export function DemoAgendamentoClient({
  nichoInicial = 'dentista',
  modoFocadoInicial = false,
}: {
  nichoInicial?: DemoNichoId;
  modoFocadoInicial?: boolean;
}) {
  const searchParams = useSearchParams();
  const nichoUrlRaw = searchParams.get('nicho');

  const [nicho, setNicho] = useState<DemoNichoId>(nichoInicial);
  const [modoFocado, setModoFocado] = useState<boolean>(modoFocadoInicial);
  const [seletorAberto, setSeletorAberto] = useState<boolean>(false);
  const [logoCoachmarkAberto, setLogoCoachmarkAberto] = useState<boolean>(true);

  const { preset, dict } = obterPresetDemoNicho(nicho);
  const visualNicho = VISUAL_POR_NICHO[nicho];
  const IconeNicho = visualNicho.Icone;
  const imagemNicho = obterImagemNichoDemo(nicho, nichoUrlRaw);
  const [imgSrc, setImgSrc] = useState<string>(imagemNicho.localSrc);
  const [imgFalhou, setImgFalhou] = useState<boolean>(false);

  useEffect(() => {
    setImgSrc(imagemNicho.localSrc);
    setImgFalhou(false);
  }, [imagemNicho.localSrc]);

  const servicosDemo = preset.servicos.map((s) => ({
    id: s.id,
    nome: s.nome,
    duracaoMinutos: s.duracaoMinutos,
    preco: formatarPrecoBRL(s.preco),
  }));

  const profissionaisUnicos = Array.from(
    new Set(preset.agendamentosHoje.map((a) => a.profissional))
  );
  const profissionaisDemo = [
    { id: 'qualquer', nome: `Qualquer ${dict.profissionalSingular.toLowerCase()} disponível` },
    ...profissionaisUnicos.map((nome, idx) => ({ id: `prof-${idx}`, nome })),
  ];

  const [servicoId, setServicoId] = useState<string>(servicosDemo[0]?.id || '');
  const [profissionalId, setProfissionalId] = useState<string>(profissionaisDemo[0].id);
  const [horario, setHorario] = useState<string>('15:30');
  const [nomeCliente, setNomeCliente] = useState<string>(
    preset.clientes[0]?.nome || 'Paciente Demo'
  );
  const [etapa, setEtapa] = useState<'selecao' | 'pin' | 'confirmado'>('selecao');
  const [pinDigitado, setPinDigitado] = useState<string>('849210');
  const [segundosLock, setSegundosLock] = useState<number>(598);

  const aplicarNicho = (novo: DemoNichoId, atualizarUrl = true) => {
    const prox = obterPresetDemoNicho(novo);
    setNicho(novo);
    setServicoId(prox.preset.servicos[0]?.id || '');
    setProfissionalId('qualquer');
    setNomeCliente(prox.preset.clientes[0]?.nome || 'Cliente Demo');
    setEtapa('selecao');
    setSeletorAberto(false);
    if (atualizarUrl && typeof window !== 'undefined') {
      window.history.replaceState(null, '', `/demo?nicho=${novo}`);
    }
  };

  useEffect(() => {
    if (!nichoUrlRaw) return;
    const { nicho: resolvido, foiInformado } = resolverNichoDemo(nichoUrlRaw, nichoInicial);
    if (foiInformado) {
      setModoFocado(true);
      if (resolvido !== nicho) {
        aplicarNicho(resolvido, false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nichoUrlRaw, nichoInicial]);

  const servicoAtual = servicosDemo.find((s) => s.id === servicoId) || servicosDemo[0];
  const profissionalAtual =
    profissionaisDemo.find((p) => p.id === profissionalId) || profissionaisDemo[0];

  useEffect(() => {
    if (etapa !== 'pin') return;
    const timer = setInterval(() => {
      setSegundosLock((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [etapa]);

  const formatarTempo = (total: number) => {
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const rolarPara = (id: string) => {
    if (typeof document === 'undefined') return;
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (nicho === 'clinica_estetica') {
    return <VitrineEsteticaDemo onSelectNicho={(n) => setNicho(n)} />;
  }
  if (nicho === 'dentista') {
    return <VitrineOdontologiaDemo onSelectNicho={(n) => setNicho(n)} />;
  }
  if (nicho === 'barbearia') {
    return <VitrineBarbeariaDemo onSelectNicho={(n) => setNicho(n)} />;
  }
  if (nicho === 'pet_shop') {
    return <VitrinePetShopDemo onSelectNicho={(n) => setNicho(n)} />;
  }
  if (nicho === 'psicologia') {
    return <VitrinePsicologiaDemo onSelectNicho={(n) => setNicho(n)} />;
  }
  if (nicho === 'podologia') {
    return <VitrinePodologiaDemo onSelectNicho={(n) => setNicho(n)} />;
  }

  return (
    <div
      className="min-h-screen bg-[#ECEFF4] text-[#2E3440] font-sans overflow-x-hidden scroll-smooth"
      style={{ fontFamily: OPCAO2_TOKENS.typography.sans }}
    >
      {/* Cabeçalho Limpo e Editorial */}
      <header className="sticky top-0 z-40 border-b border-[#D8DEE9] bg-[#FFFFFF]/95 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative hidden sm:block shrink-0">
              <button
                type="button"
                onClick={() => setLogoCoachmarkAberto((prev) => !prev)}
                className="inline-flex items-center rounded-lg border-2 border-dashed border-[#B45309]/65 bg-[#FFFBF5] px-3 py-1.5 text-[11px] font-extrabold tracking-[0.16em] text-[#B45309] uppercase shadow-sm hover:border-[#B45309] transition-colors cursor-pointer"
                title="Espaço reservado para o logotipo do seu negócio"
              >
                [ SEU LOGO AQUI ]
              </button>

              {logoCoachmarkAberto && (
                <div
                  role="status"
                  className="absolute left-0 top-full mt-2.5 z-50 w-64 rounded-xl border border-[#B45309]/40 bg-[#2E3440] px-3 py-2 text-[11px] text-[#ECEFF4] shadow-lg"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -top-2 left-6 inline-block text-xs leading-none text-[#2E3440] animate-bounce"
                  >
                    ▲
                  </span>
                  <div className="flex items-start justify-between gap-2">
                    <p className="leading-snug">
                      <strong className="text-[#EBCB8B]">Sua marca aqui:</strong> exibimos seu logotipo e identidade no topo da vitrine.
                    </p>
                    <button
                      type="button"
                      onClick={() => setLogoCoachmarkAberto(false)}
                      aria-label="Fechar dica do logotipo"
                      className="text-[#D8DEE9]/75 hover:text-white px-1 leading-none cursor-pointer shrink-0"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <IconeNicho className="h-4 w-4 text-[#5E81AC] stroke-[1.5] shrink-0" />
              <span className="text-sm font-bold text-[#2E3440] truncate">
                {preset.nomeEstabelecimento}
              </span>
              <span className="hidden md:inline-flex items-center rounded-full border border-[#D8DEE9] bg-[#ECEFF4] px-2 py-0.5 text-[10px] font-semibold text-[#4C566A] tabular-nums shrink-0">
                5,0 ★
              </span>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-6 text-xs font-medium text-[#4C566A]">
            <a
              href="#servicos"
              onClick={(e) => {
                e.preventDefault();
                rolarPara('servicos');
              }}
              className="hover:text-[#2E3440] transition-colors"
            >
              {visualNicho.itemLabel === 'procedimento' ? 'Procedimentos' : 'Serviços'}
            </a>
            <a
              href="#agendar"
              onClick={(e) => {
                e.preventDefault();
                rolarPara('agendar');
              }}
              className="hover:text-[#2E3440] transition-colors"
            >
              Agendar
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {modoFocado ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setSeletorAberto((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D8DEE9] bg-[#ECEFF4] px-2.5 py-1.5 text-[11px] font-semibold text-[#4C566A] hover:bg-[#E5E9F0] hover:text-[#2E3440] transition-colors cursor-pointer"
                >
                  <span className="hidden sm:inline">Trocar Segmento</span>
                  <span className="sm:hidden">{preset.rotulo}</span>
                  <ChevronDown className="h-3 w-3" />
                </button>
                {seletorAberto && (
                  <div className="absolute right-0 top-full mt-1.5 z-50 w-48 rounded-xl border border-[#D8DEE9] bg-[#FFFFFF] p-1.5 shadow-lg">
                    {DEMO_NICHOS_LISTA.map((item) => {
                      const ativo = item.id === nicho;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => aplicarNicho(item.id)}
                          className={`w-full text-left rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                            ativo
                              ? 'bg-[#5E81AC] text-white'
                              : 'text-[#2E3440] hover:bg-[#E5E9F0]'
                          }`}
                        >
                          {item.rotulo}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <select
                aria-label="Trocar Segmento"
                value={nicho}
                onChange={(e) => aplicarNicho(e.target.value as DemoNichoId)}
                className="rounded-lg border border-[#D8DEE9] bg-[#ECEFF4] px-2.5 py-1.5 text-[11px] font-semibold text-[#2E3440] focus:outline-none focus:border-[#5E81AC] cursor-pointer"
              >
                {DEMO_NICHOS_LISTA.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.rotulo}
                  </option>
                ))}
              </select>
            )}

            <Link
              href={`/demo/painel?nicho=${nicho}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#5E81AC] px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#4C6E96] transition-colors"
            >
              <span className="hidden sm:inline">Ir para o Painel &rarr;</span>
              <span className="sm:hidden">Painel &rarr;</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-16 space-y-16">
        {/* Hero Editorial em Duas Colunas */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="relative inline-block sm:hidden">
              <button
                type="button"
                onClick={() => setLogoCoachmarkAberto((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-lg border-2 border-dashed border-[#B45309]/65 bg-[#FFFBF5] px-3 py-1.5 text-[11px] font-extrabold tracking-[0.16em] text-[#B45309] uppercase shadow-sm"
              >
                [ SEU LOGO AQUI ]
              </button>
              {logoCoachmarkAberto && (
                <div className="mt-2 rounded-xl border border-[#B45309]/40 bg-[#2E3440] px-3 py-2 text-[11px] text-[#ECEFF4] shadow-md flex items-start justify-between gap-2">
                  <span className="leading-snug">
                    <strong className="text-[#EBCB8B]">↑ Sua marca aqui:</strong> logotipo e identidade do seu negócio.
                  </span>
                  <button
                    type="button"
                    onClick={() => setLogoCoachmarkAberto(false)}
                    aria-label="Fechar dica do logotipo"
                    className="text-[#D8DEE9]/75 hover:text-white px-1 shrink-0"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>

            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B45309]">
              {preset.rotulo} • Agenda Online
            </p>

            <h1
              className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-[-0.02em] text-[#2E3440] leading-[1.12]"
              style={{ fontFamily: OPCAO2_TOKENS.typography.display }}
            >
              Atendimento com hora marcada e confirmação imediata.
            </h1>

            <p className="text-base text-[#4C566A] leading-relaxed max-w-lg">
              Escolha o {visualNicho.itemLabel} desejado, selecione o {dict.profissionalSingular.toLowerCase()} e reserve seu horário sem espera.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href="#agendar"
                onClick={(e) => {
                  e.preventDefault();
                  setLogoCoachmarkAberto(false);
                  rolarPara('agendar');
                }}
                className={OPCAO2_CLASSES.peachCtaLg}
              >
                Agende Aqui Seu Horário &rarr;
              </a>
              <span className="text-xs font-medium text-[#4C566A] whitespace-nowrap">
                Confirmação por PIN no WhatsApp
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#D8DEE9] bg-[#FFFFFF] p-2.5 shadow-sm">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#ECEFF4] flex items-center justify-center">
                {!imgFalhou ? (
                  <img
                    src={imgSrc}
                    alt={imagemNicho.alt}
                    onError={() => {
                      if (imgSrc !== imagemNicho.fallbackSrc) {
                        setImgSrc(imagemNicho.fallbackSrc);
                      } else {
                        setImgFalhou(true);
                      }
                    }}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2 p-8 text-center text-[#4C566A]">
                    <IconeNicho className="h-9 w-9 text-[#5E81AC] stroke-[1.5]" />
                    <span className="text-xs font-medium">{preset.rotulo}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Faixa de Serviços em Destaque (3 Cards Horizontais) */}
        <section id="servicos" className="space-y-6 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#D8DEE9] pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5E81AC]">
                {visualNicho.itemLabel === 'procedimento' ? 'Procedimentos' : 'Serviços'} em destaque
              </p>
              <h2 className="font-serif text-2xl sm:text-[28px] font-bold tracking-[-0.015em] text-[#2E3440] mt-1">
                Opções com horário reservado
              </h2>
            </div>
            <p className="text-xs text-[#4C566A]">
              Duração transparente e atendimento pontual
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {servicosDemo.slice(0, 3).map((s) => (
              <div
                key={s.id}
                className="flex flex-col justify-between rounded-2xl border border-[#D8DEE9] bg-[#FFFFFF] p-6 shadow-sm space-y-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-bold text-[#2E3440] leading-snug">
                      {s.nome}
                    </h3>
                    <span className="text-sm font-bold text-[#2F6F4E] font-mono tabular-nums shrink-0">
                      {s.preco}
                    </span>
                  </div>
                  <p className="text-xs text-[#4C566A] leading-relaxed tabular-nums">
                    Atendimento individualizado com duração prevista de {s.duracaoMinutos} minutos.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setServicoId(s.id);
                    setEtapa('selecao');
                    rolarPara('agendar');
                  }}
                  className="min-h-[44px] w-full rounded-xl border border-[#D8DEE9] bg-[#E5E9F0] px-4 py-2.5 text-xs font-bold text-[#2E3440] hover:bg-[#D8DEE9] transition-colors cursor-pointer"
                >
                  Selecionar Horário
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Formulário de Agendamento (#agendar) */}
        <section
          id="agendar"
          className="mx-auto max-w-3xl rounded-3xl border border-[#D8DEE9] bg-[#FFFFFF] p-5 sm:p-8 shadow-sm space-y-6 scroll-mt-24"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8DEE9] pb-5">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="h-11 w-11 rounded-xl bg-[#5E81AC] text-white flex items-center justify-center shrink-0">
                <IconeNicho className="h-5 w-5 stroke-[1.75]" />
              </div>
              <div className="min-w-0">
                <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-[-0.015em] text-[#2E3440] truncate">
                  {dict.agendamentoSingular} Online
                </h2>
                <p className="text-xs text-[#4C566A] mt-0.5">
                  Trava provisória de 10 minutos com validação por PIN ({preset.rotulo})
                </p>
              </div>
            </div>
          </div>

          {etapa === 'selecao' && (
            <div className="space-y-6">
              {/* 1. Serviço / Procedimento */}
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5E81AC]">
                  1. Escolha o {visualNicho.itemLabel}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {servicosDemo.map((s) => {
                    const ativo = s.id === servicoId;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setServicoId(s.id)}
                        className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                          ativo
                            ? 'border-[#5E81AC] bg-[#5E81AC] text-white shadow-sm'
                            : 'border-[#D8DEE9] bg-[#FFFFFF] text-[#2E3440] hover:bg-[#E5E9F0] hover:border-[#5E81AC]/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-sm font-bold ${ativo ? 'text-white' : 'text-[#2E3440]'}`}>
                            {s.nome}
                          </span>
                          <span
                            className={`text-xs font-mono tabular-nums font-bold ${
                              ativo ? 'text-white' : 'text-[#2F6F4E]'
                            }`}
                          >
                            {s.preco}
                          </span>
                        </div>
                        <p className={`text-xs mt-1 tabular-nums ${ativo ? 'text-white/85' : 'text-[#4C566A]'}`}>
                          Duração: {s.duracaoMinutos} min
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Profissional */}
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5E81AC]">
                  2. {dict.profissionalSingular}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {profissionaisDemo.map((p) => {
                    const ativo = p.id === profissionalId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setProfissionalId(p.id)}
                        className={`min-h-[44px] flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                          ativo
                            ? 'border-[#5E81AC] bg-[#5E81AC] text-white shadow-sm'
                            : 'border-[#D8DEE9] bg-[#E5E9F0] text-[#2E3440] hover:bg-[#D8DEE9]'
                        }`}
                      >
                        <User className={`h-3.5 w-3.5 shrink-0 ${ativo ? 'text-white' : 'text-[#5E81AC]'}`} />
                        <span className="truncate">{p.nome}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Horário */}
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5E81AC]">
                  3. Horário disponível hoje
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {HORARIOS_DEMO.map((h) => {
                    const ativo = h === horario;
                    return (
                      <button
                        key={h}
                        type="button"
                        onClick={() => setHorario(h)}
                        className={`min-h-[44px] rounded-xl border py-2.5 text-xs font-mono tabular-nums font-bold transition-colors cursor-pointer ${
                          ativo
                            ? 'border-[#5E81AC] bg-[#5E81AC] text-white shadow-sm'
                            : 'border-[#D8DEE9] bg-[#E5E9F0] text-[#2E3440] hover:bg-[#D8DEE9]'
                        }`}
                      >
                        {h}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Nome */}
              <div className="space-y-2">
                <label
                  htmlFor="demo-nome-cliente"
                  className="block text-xs font-bold uppercase tracking-wider text-[#5E81AC]"
                >
                  4. {visualNicho.pessoaLabel}
                </label>
                <input
                  id="demo-nome-cliente"
                  type="text"
                  value={nomeCliente}
                  onChange={(e) => setNomeCliente(e.target.value)}
                  placeholder={visualNicho.pessoaPlaceholder}
                  className="w-full rounded-xl border border-[#D8DEE9] bg-[#FFFFFF] px-4 py-2.5 text-sm text-[#2E3440] placeholder-[#4C566A]/60 focus:outline-none focus:border-[#5E81AC] focus:ring-2 focus:ring-[#5E81AC]/20"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setSegundosLock(598);
                  setEtapa('pin');
                }}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#A3BE8C] px-6 py-3.5 text-sm font-bold text-[#2E3440] hover:bg-[#93b379] transition-colors cursor-pointer shadow-sm tabular-nums"
              >
                <Calendar className="h-4 w-4" />
                <span>Pré-reservar horário ({horario})</span>
              </button>
            </div>
          )}

          {etapa === 'pin' && (
            <div className="space-y-5 rounded-2xl border border-[#EBCB8B] bg-[#EBCB8B]/20 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FFFFFF] border border-[#D08770]/40 text-[#D08770] shadow-sm">
                <Lock className="h-6 w-6" />
              </div>

              <div className="space-y-1">
                <h2 className="text-lg font-black text-[#2E3440]">
                  Horário pré-reservado por 10 minutos
                </h2>
                <p className="text-xs text-[#4C566A] tabular-nums">
                  {servicoAtual.nome} às <strong className="text-[#2E3440]">{horario}</strong> com{' '}
                  <strong className="text-[#2E3440]">{profissionalAtual.nome}</strong>.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-[#D08770]/50 bg-[#FFFFFF] px-4 py-1.5 text-xs font-mono tabular-nums font-bold text-[#2E3440] shadow-sm">
                <Clock className="h-3.5 w-3.5 text-[#D08770]" />
                <span>Expira em {formatarTempo(segundosLock)}</span>
              </div>

              <div className="max-w-xs mx-auto space-y-2">
                <label
                  htmlFor="demo-pin-input"
                  className="block text-xs font-semibold text-[#2E3440]"
                >
                  Código PIN enviado no WhatsApp (simulação: 849210)
                </label>
                <input
                  id="demo-pin-input"
                  type="text"
                  maxLength={6}
                  value={pinDigitado}
                  onChange={(e) => setPinDigitado(e.target.value.replace(/\D/g, ''))}
                  className="w-full rounded-xl border border-[#D8DEE9] bg-[#FFFFFF] px-4 py-3 text-center font-mono tabular-nums text-lg font-black tracking-[0.35em] text-[#2E3440] focus:outline-none focus:border-[#5E81AC] focus:ring-2 focus:ring-[#5E81AC]/20 shadow-sm"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setEtapa('selecao')}
                  className="min-h-[44px] rounded-xl border border-[#D8DEE9] bg-[#FFFFFF] px-5 py-2.5 text-xs font-bold text-[#2E3440] hover:bg-[#E5E9F0] transition-colors cursor-pointer"
                >
                  Alterar horário
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const servicoRaw = preset.servicos.find((s) => s.id === servicoAtual?.id) || preset.servicos[0];
                    salvarReservaDemoMemoria(nicho, {
                      id: `demo-sync-${Date.now()}`,
                      clienteNome: `${(nomeCliente || dict.clienteSingular).trim()} (Reserva Demo)`,
                      servico: servicoAtual?.nome || servicoRaw?.nome || 'Atendimento',
                      profissional:
                        profissionalId === 'qualquer'
                          ? profissionaisUnicos[0] || dict.profissionalSingular
                          : profissionalAtual.nome,
                      horario,
                      valor: servicoRaw?.preco ?? 0,
                      status: 'confirmado',
                    });
                    setEtapa('confirmado');
                  }}
                  className="min-h-[44px] rounded-xl bg-[#A3BE8C] px-6 py-2.5 text-xs font-bold text-[#2E3440] hover:bg-[#93b379] transition-colors cursor-pointer shadow-sm"
                >
                  Confirmar Agendamento
                </button>
              </div>
            </div>
          )}

          {etapa === 'confirmado' && (
            <div className="space-y-5 rounded-2xl border border-[#A3BE8C] bg-[#A3BE8C]/15 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#A3BE8C]/30 text-[#2F6F4E]">
                <CheckCircle2 className="h-7 w-7" />
              </div>

              <div className="space-y-1.5">
                <h2 className="text-xl font-black text-[#2E3440]">
                  {dict.agendamentoSingular} Confirmado!
                </h2>
                <p className="text-xs sm:text-sm text-[#4C566A] tabular-nums">
                  {nomeCliente || dict.clienteSingular}, seu horário de <strong className="text-[#2E3440]">{servicoAtual.nome}</strong> às{' '}
                  <strong className="text-[#2E3440]">{horario}</strong> está garantido. {visualNicho.notaConfirmacao}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setEtapa('selecao')}
                  className="min-h-[44px] rounded-xl border border-[#D8DEE9] bg-[#FFFFFF] px-5 py-2.5 text-xs font-bold text-[#2E3440] hover:bg-[#E5E9F0] transition-colors cursor-pointer"
                >
                  Testar novamente
                </button>
                <Link
                  href={`/demo/painel?nicho=${nicho}`}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#A3BE8C] px-6 py-2.5 text-xs font-bold text-[#2E3440] hover:bg-[#93b379] transition-colors shadow-sm"
                >
                  <span>Ver Este Horário na Agenda do Lojista &rarr;</span>
                </Link>
                <Link
                  href="/#planos"
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#5E81AC] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#4C6E96] transition-colors shadow-sm"
                >
                  <span>Quero isso no meu negócio</span>
                </Link>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
