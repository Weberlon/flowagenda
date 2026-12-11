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
import {
  DEMO_NICHOS_LISTA,
  obterPresetDemoNicho,
  resolverNichoDemo,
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

  const { preset, dict } = obterPresetDemoNicho(nicho);
  const visualNicho = VISUAL_POR_NICHO[nicho];
  const IconeNicho = visualNicho.Icone;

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

  return (
    <div className="min-h-screen bg-[#ECEFF4] text-[#2E3440] font-sans overflow-x-hidden">
      {/* Faixa informativa do modo demonstração */}
      <div className="border-b border-[#D8DEE9] bg-[#FFFFFF] px-4 py-2 text-xs text-[#4C566A]">
        <div className="mx-auto max-w-5xl flex flex-wrap items-center justify-center sm:justify-between gap-2">
          <div className="text-center sm:text-left">
            <span className="font-semibold text-[#5E81AC]">
              {modoFocado ? `Demonstração Exclusiva • ${preset.rotulo}` : 'Modo Demonstração Interativa'}
            </span>{' '}
            <span className="hidden sm:inline">
              — Simule um agendamento completo sem gravar dados reais no banco.
            </span>
          </div>

          {modoFocado ? (
            <div className="relative flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSeletorAberto((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8DEE9] bg-[#ECEFF4] px-2.5 py-1 text-[11px] font-semibold text-[#4C566A] hover:bg-[#E5E9F0] hover:text-[#2E3440] transition-colors cursor-pointer"
              >
                <span>Trocar segmento</span>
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
            <div className="flex items-center gap-2">
              <label
                htmlFor="demo-segmento-select"
                className="text-[11px] font-semibold text-[#4C566A]"
              >
                Segmento em demonstração:
              </label>
              <select
                id="demo-segmento-select"
                value={nicho}
                onChange={(e) => aplicarNicho(e.target.value as DemoNichoId)}
                className="rounded-lg border border-[#D8DEE9] bg-[#ECEFF4] px-2.5 py-1 text-xs font-semibold text-[#2E3440] focus:outline-none focus:border-[#5E81AC] cursor-pointer"
              >
                {DEMO_NICHOS_LISTA.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.rotulo}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Cabeçalho */}
      <header className="border-b border-[#D8DEE9] bg-[#FFFFFF]/95 backdrop-blur-xl sticky top-0 z-40 shadow-sm">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8DEE9] bg-[#E5E9F0] px-3 py-1.5 text-xs font-semibold text-[#2E3440] hover:bg-[#D8DEE9] transition-colors shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden xs:inline sm:inline">Voltar ao site</span>
            </Link>
            <BrandLogo variant="sm" showText={false} />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/demo/painel?nicho=${nicho}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8DEE9] bg-[#E5E9F0] px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs font-bold text-[#2E3440] hover:bg-[#D8DEE9] transition-colors"
            >
              <span>Painel do Lojista</span>
            </Link>
            <Link
              href="/#planos"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#5E81AC] px-3.5 sm:px-4 py-2 text-xs font-bold text-white hover:bg-[#4C6E96] transition-colors shadow-sm"
            >
              <span>Ativar no Meu Negócio</span>
              <ArrowRight className="h-3.5 w-3.5 hidden sm:inline" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-10 space-y-5">
        {/* Cartão do estabelecimento fictício */}
        <div className="rounded-3xl border border-[#D8DEE9] bg-[#FFFFFF] p-5 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8DEE9] pb-5">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="h-12 w-12 rounded-2xl bg-[#5E81AC] text-white flex items-center justify-center font-black text-base shadow-sm shrink-0">
                <IconeNicho className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-black text-[#2E3440] truncate">
                    {preset.nomeEstabelecimento}
                  </h1>
                  <span className="rounded-full bg-[#A3BE8C]/25 border border-[#A3BE8C] px-2.5 py-0.5 text-[10px] font-bold text-[#2E3440] tabular-nums">
                    5.0 ★ Google
                  </span>
                </div>
                <p className="text-xs text-[#4C566A] mt-0.5">
                  {dict.agendamentoSingular} online com trava de 10 minutos e validação por PIN ({preset.rotulo})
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
                  onClick={() => setEtapa('confirmado')}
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
                  href="/#planos"
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#5E81AC] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#4C6E96] transition-colors shadow-sm"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Quero isso no meu negócio</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
