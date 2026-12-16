'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Brain,
  ShieldCheck,
  Calendar,
  Clock,
  CheckCircle2,
  Lock,
  ArrowRight,
  ChevronDown,
  Award,
  HeartHandshake,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { OPCAO2_CLASSES } from '@/lib/theme-opcao2';
import {
  DEMO_NICHOS_LISTA,
  obterPresetDemoNicho,
  salvarReservaDemoMemoria,
  type DemoNichoId,
} from '@/lib/demo-painel-data';

interface VitrinePsicologiaDemoProps {
  onSelectNicho: (nicho: DemoNichoId) => void;
}

const CENARIOS_PACIENTES = [
  {
    id: 'sobrecarga',
    titulo: 'Sobrecarga emocional, ansiedade ou estresse no dia a dia',
    protocolo: 'Psicoterapia Individual (Presencial ou Online)',
    beneficio: 'Escuta qualificada em ambiente seguro para organizar demandas e construir estratégias práticas.',
    termoBusca: 'Individual',
  },
  {
    id: 'primeira_sessao',
    titulo: 'Dúvida sobre como funciona a primeira sessão e o sigilo',
    protocolo: 'Sessão Inicial de Acolhimento & Alinhamento',
    beneficio: 'Explicação clara sobre sigilo profissional (CFP), frequência e objetivos sem pressão.',
    termoBusca: 'Acolhimento',
  },
  {
    id: 'horario_estavel',
    titulo: 'Busca por atendimento presencial ou online com horário estável',
    protocolo: 'Acompanhamento Semanal com Horário Fixo',
    beneficio: 'Reserva recorrente garantida com lembrete administrativo neutro, sem exposição clínica.',
    termoBusca: 'Online',
  },
  {
    id: 'clareza_valores',
    titulo: 'Insegurança sobre valores, frequência e formato das sessões',
    protocolo: 'Transparência de Duração, Modalidade e Valores',
    beneficio: 'Informações objetivas antes do agendamento para você decidir com tranquilidade.',
    termoBusca: 'Todos',
  },
] as const;

const PROFISSIONAIS_PSICO = [
  {
    nome: 'Dra. Helena Duarte',
    crp: 'CRP 04/48210 • Terapia Cognitivo-Comportamental',
    foco: 'Ansiedade, estresse ocupacional e regulação emocional',
  },
  {
    nome: 'Dr. André Vasconcelos',
    crp: 'CRP 04/51904 • Psicanálise Clínica',
    foco: 'Atendimento a adultos, transições de vida e autoconhecimento',
  },
  {
    nome: 'Dra. Sofia Alencar',
    crp: 'CRP 04/46332 • Psicologia Sistêmica',
    foco: 'Relações familiares, jovens adultos e teleatendimento',
  },
];

const FAQS = [
  {
    pergunta: 'Como funciona o sigilo das sessões e do prontuário?',
    resposta: 'Todo atendimento segue rigorosamente o Código de Ética Profissional do Psicólogo (CFP) e a LGPD. Lembretes administrativos são neutros e nunca expõem conteúdo clínico.',
  },
  {
    pergunta: 'Como é a primeira sessão?',
    resposta: 'É um espaço de acolhimento para compreender sua demanda, alinhar modalidade (presencial ou online), frequência e responder dúvidas.',
  },
  {
    pergunta: 'Posso remarcar ou testar o painel do consultório demo?',
    resposta: 'Sim! Ao confirmar com o PIN em memória, a sessão aparece na Agenda de Hoje e no CRM Kanban em /demo/painel?nicho=psicologia.',
  },
];

const HORARIOS_DEMO = ['09:00', '10:30', '14:00', '15:30', '17:00', '18:30'];

function formatarBRL(valor: number): string {
  if (valor <= 0) return 'Sob consulta';
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function VitrinePsicologiaDemo({ onSelectNicho }: VitrinePsicologiaDemoProps) {
  const { preset } = useMemo(() => obterPresetDemoNicho('psicologia'), []);
  const heroImage = '/images/nichos/estetica.jpg';

  const [cenarioSelecionado, setCenarioSelecionado] = useState<string>(CENARIOS_PACIENTES[0].id);
  const [modalidadeFiltro, setModalidadeFiltro] = useState<string>('Todos');
  const [servicoSelecionado, setServicoSelecionado] = useState(preset.servicos[0]);
  const [profissionalSelecionado, setProfissionalSelecionado] = useState(PROFISSIONAIS_PSICO[0]);
  const [horarioSelecionado, setHorarioSelecionado] = useState(HORARIOS_DEMO[0]);
  const [nomePaciente, setNomePaciente] = useState('');
  const [telefonePaciente, setTelefonePaciente] = useState('');
  const [pinGerado, setPinGerado] = useState<string | null>(null);
  const [pinDigitado, setPinDigitado] = useState('');
  const [reservaConfirmada, setReservaConfirmada] = useState(false);
  const [faqAberta, setFaqAberta] = useState<number | null>(0);

  const cenarioAtual =
    CENARIOS_PACIENTES.find((c) => c.id === cenarioSelecionado) ?? CENARIOS_PACIENTES[0];

  const servicosFiltrados = useMemo(() => {
    if (modalidadeFiltro === 'Todos') return preset.servicos;
    return preset.servicos.filter((s) =>
      s.nome.toLowerCase().includes(modalidadeFiltro.toLowerCase())
    );
  }, [modalidadeFiltro, preset.servicos]);

  const handleSelecionarCenario = (id: string, termoBusca: string) => {
    setCenarioSelecionado(id);
    if (termoBusca !== 'Todos') {
      const match = preset.servicos.find((s) =>
        s.nome.toLowerCase().includes(termoBusca.toLowerCase())
      );
      if (match) setServicoSelecionado(match);
    }
  };

  const handleGerarPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomePaciente.trim()) return;
    const novoPin = String(Math.floor(1000 + Math.random() * 9000));
    setPinGerado(novoPin);
    setPinDigitado(novoPin);
    setReservaConfirmada(false);
  };

  const handleConfirmarPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinGerado || pinDigitado.trim() !== pinGerado) return;

    salvarReservaDemoMemoria('psicologia', {
      id: `demo-sync-${Date.now()}`,
      clienteNome: `${nomePaciente.trim()} (Reserva Demo)`,
      servico: servicoSelecionado.nome,
      profissional: profissionalSelecionado.nome,
      horario: horarioSelecionado,
      valor: servicoSelecionado.preco,
      status: 'confirmado',
    });
    setReservaConfirmada(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF3EC] text-[#2E241D]">
      {/* Cabeçalho Sticky */}
      <header className="sticky top-0 z-40 border-b border-[#DFD2BA] bg-[#FFFDF9]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <span className="hidden sm:inline-flex items-center rounded-full border border-[#D99B72] bg-[#FCE9D8] px-2.5 py-0.5 text-[11px] font-bold text-[#8F3F1A] whitespace-nowrap">
              Modo Demonstração
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-5 text-xs font-semibold text-[#4C566A]">
            <a href="#acolhimento" className="hover:text-[#C25E2E] whitespace-nowrap">Acolhimento</a>
            <a href="#espaco" className="hover:text-[#C25E2E] whitespace-nowrap">Espaço</a>
            <a href="#sessoes" className="hover:text-[#C25E2E] whitespace-nowrap">Sessões</a>
            <a href="#agendar" className="hover:text-[#C25E2E] whitespace-nowrap">Agendar</a>
          </nav>

          <div className="flex items-center gap-2">
            <select
              aria-label="Trocar nicho de demonstração"
              value="psicologia"
              onChange={(e) => onSelectNicho(e.target.value as DemoNichoId)}
              className="rounded-xl border border-[#DFD2BA] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-semibold text-[#2E241D] focus:border-[#C25E2E] focus:outline-none"
            >
              {DEMO_NICHOS_LISTA.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.rotulo}
                </option>
              ))}
            </select>
            <Link
              href="/demo/painel?nicho=psicologia"
              className={`px-3 py-1.5 text-xs whitespace-nowrap ${OPCAO2_CLASSES.peachCta}`}
            >
              <span>Ver Painel</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Sóbrio e Acolhedor */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D99B72] bg-[#FCE9D8] px-3 py-1 text-xs font-bold text-[#8F3F1A] whitespace-nowrap">
              <ShieldCheck className="h-3.5 w-3.5 text-[#2F6F4E]" />
              <span>Sigilo Ético (CFP) & LGPD • Presencial e Online</span>
            </div>

            <h1 className="font-serif text-3xl font-bold leading-tight text-[#2E241D] sm:text-5xl">
              Escuta qualificada, acolhimento ético e clareza para o seu cuidado.
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[#5C4B3E] sm:text-base">
              Atendimento psicológico presencial ou por teleatendimento com horário reservado, sigilo absoluto e agendamento simples por PIN.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#agendar"
                className={`px-5 py-3 text-sm whitespace-nowrap ${OPCAO2_CLASSES.peachCta}`}
              >
                <Calendar className="h-4 w-4" />
                <span>Agendar Sessão</span>
              </a>
              <a
                href="#sessoes"
                className="inline-flex items-center gap-2 rounded-full border border-[#DFD2BA] bg-[#FFFDF9] px-5 py-3 text-sm font-semibold text-[#2E241D] hover:bg-[#F3E2CA] whitespace-nowrap"
              >
                <span>Ver Modalidades & Valores</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-[#DFD2BA] bg-[#FFFDF9] p-2 shadow-xl">
              <img
                src={heroImage}
                alt="Ambiente terapêutico sereno e reservado"
                className="h-72 w-full rounded-2xl object-cover sm:h-96"
              />
              <div className="mt-2 flex items-center justify-between rounded-xl bg-[#FAF3EC] px-3.5 py-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#2E241D]">
                  <Lock className="h-4 w-4 text-[#2F6F4E]" />
                  Prontuário restrito ao psicólogo
                </span>
                <span className="font-mono font-bold text-[#C25E2E] tabular-nums">CFP / LGPD</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Matriz Interativa de 4 Cenários */}
      <section id="acolhimento" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C25E2E]">
            Primeiro passo com segurança
          </span>
          <h2 className="mt-1 font-serif text-2xl font-bold text-[#2E241D] sm:text-3xl">
            Qual momento melhor descreve a sua busca hoje?
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
            {CENARIOS_PACIENTES.map((c) => {
              const ativa = c.id === cenarioSelecionado;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelecionarCenario(c.id, c.termoBusca)}
                  className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                    ativa
                      ? 'border-[#C87D55] bg-gradient-to-br from-[#FCE9D8] to-[#F4D3B8] shadow-md'
                      : 'border-[#DFD2BA] bg-[#FFFDF9] hover:bg-[#FAF3EC]'
                  }`}
                >
                  <p className="text-sm font-bold text-[#2E241D]">{c.titulo}</p>
                  <p className="mt-1.5 text-xs text-[#5C4B3E]">{c.protocolo}</p>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-[#DFD2BA] bg-[#FFFDF9] p-6 shadow-sm lg:col-span-5 flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCE9D8] px-3 py-1 text-[11px] font-bold text-[#8F3F1A] whitespace-nowrap">
                <Sparkles className="h-3 w-3" />
                Formato Sugerido
              </span>
              <h3 className="mt-3 font-serif text-xl font-bold text-[#2E241D]">
                {cenarioAtual.protocolo}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5C4B3E]">{cenarioAtual.beneficio}</p>
            </div>
            <a
              href="#agendar"
              className={`mt-5 w-full justify-center py-2.5 text-xs whitespace-nowrap ${OPCAO2_CLASSES.peachCta}`}
            >
              <span>Agendar neste formato</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Espaço & Profissionais */}
      <section id="espaco" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h2 className="font-serif text-2xl font-bold text-[#2E241D] sm:text-3xl">
          Espaço Reservado & Profissionais (CRP)
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {PROFISSIONAIS_PSICO.map((p) => (
            <div
              key={p.nome}
              className="rounded-2xl border border-[#DFD2BA] bg-[#FFFDF9] p-5 shadow-sm"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-[#C25E2E]">
                <Award className="h-4 w-4" />
                <span>Psicologia Clínica</span>
              </div>
              <h3 className="mt-2 font-serif text-lg font-bold text-[#2E241D]">{p.nome}</h3>
              <p className="text-xs font-semibold text-[#5C4B3E]">{p.crp}</p>
              <p className="mt-2 text-xs text-[#4C566A]">{p.foco}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Catálogo de Sessões */}
      <section id="sessoes" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl font-bold text-[#2E241D] sm:text-3xl">
            Sessões & Modalidades
          </h2>
          <div className="flex flex-wrap gap-2">
            {['Todos', 'Presencial', 'Online'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setModalidadeFiltro(cat)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  modalidadeFiltro === cat
                    ? 'border-[#C87D55] bg-[#FCE9D8] text-[#8F3F1A]'
                    : 'border-[#DFD2BA] bg-[#FFFDF9] text-[#5C4B3E]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {servicosFiltrados.map((s) => {
            const selecionado = servicoSelecionado.id === s.id;
            return (
              <div
                key={s.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                  selecionado
                    ? 'border-[#C87D55] bg-[#FCE9D8]/50 shadow-md'
                    : 'border-[#DFD2BA] bg-[#FFFDF9]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-lg font-bold text-[#2E241D]">{s.nome}</h3>
                    <span className="font-sans text-sm font-bold text-[#C25E2E] tabular-nums whitespace-nowrap">
                      {formatarBRL(s.preco)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#5C4B3E]">
                    Atendimento individual com sigilo ético e lembrete neutro
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-[#DFD2BA]/70">
                  <span className="inline-flex items-center gap-1 text-xs text-[#4C566A] tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {s.duracaoMinutos} min
                  </span>
                  <a
                    href="#agendar"
                    onClick={() => setServicoSelecionado(s)}
                    className="rounded-full border border-[#C87D55] bg-[#FFFDF9] px-3.5 py-1.5 text-xs font-bold text-[#8F3F1A] hover:bg-[#FCE9D8] whitespace-nowrap"
                  >
                    Selecionar
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Agendamento Online com PIN */}
      <section id="agendar" className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="rounded-3xl border border-[#DFD2BA] bg-[#FFFDF9] p-6 sm:p-8 shadow-lg">
          <h2 className="font-serif text-2xl font-bold text-[#2E241D]">
            Agendamento Online (Simulação em Memória)
          </h2>
          <p className="mt-1 text-xs text-[#5C4B3E]">
            Sessão selecionada: <strong>{servicoSelecionado.nome}</strong> •{' '}
            <span className="tabular-nums">{formatarBRL(servicoSelecionado.preco)}</span>
          </p>

          <form onSubmit={handleGerarPin} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#2E241D]">Seu nome *</label>
              <input
                type="text"
                required
                value={nomePaciente}
                onChange={(e) => setNomePaciente(e.target.value)}
                placeholder="Ex: Mariana Costa"
                className="w-full rounded-xl border border-[#DFD2BA] bg-[#FAF3EC] px-3.5 py-2.5 text-sm text-[#2E241D] focus:border-[#C25E2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#2E241D]">WhatsApp</label>
              <input
                type="tel"
                value={telefonePaciente}
                onChange={(e) => setTelefonePaciente(e.target.value)}
                placeholder="(31) 99999-0000"
                className="w-full rounded-xl border border-[#DFD2BA] bg-[#FAF3EC] px-3.5 py-2.5 text-sm tabular-nums text-[#2E241D] focus:border-[#C25E2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#2E241D]">Psicólogo(a)</label>
              <select
                value={profissionalSelecionado.nome}
                onChange={(e) => {
                  const found = PROFISSIONAIS_PSICO.find((p) => p.nome === e.target.value);
                  if (found) setProfissionalSelecionado(found);
                }}
                className="w-full rounded-xl border border-[#DFD2BA] bg-[#FAF3EC] px-3.5 py-2.5 text-sm text-[#2E241D]"
              >
                {PROFISSIONAIS_PSICO.map((p) => (
                  <option key={p.nome} value={p.nome}>
                    {p.nome}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#2E241D]">Horário</label>
              <div className="flex flex-wrap gap-1.5">
                {HORARIOS_DEMO.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHorarioSelecionado(h)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold tabular-nums whitespace-nowrap cursor-pointer ${
                      horarioSelecionado === h
                        ? 'border-[#C87D55] bg-[#FCE9D8] text-[#8F3F1A]'
                        : 'border-[#DFD2BA] bg-[#FAF3EC] text-[#5C4B3E]'
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className={`w-full justify-center py-3 text-sm whitespace-nowrap ${OPCAO2_CLASSES.peachCta}`}
              >
                <Lock className="h-4 w-4" />
                <span>Gerar PIN de Confirmação</span>
              </button>
            </div>
          </form>

          {pinGerado && !reservaConfirmada && (
            <form
              onSubmit={handleConfirmarPin}
              className="mt-5 rounded-2xl border border-[#C87D55] bg-[#FCE9D8]/60 p-4 space-y-3"
            >
              <p className="text-xs font-bold text-[#2E241D]">
                PIN simulado gerado: <span className="font-mono text-sm tabular-nums">{pinGerado}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={pinDigitado}
                  onChange={(e) => setPinDigitado(e.target.value)}
                  className="rounded-xl border border-[#DFD2BA] bg-[#FFFFFF] px-3 py-2 text-sm font-mono tabular-nums"
                />
                <button
                  type="submit"
                  className={`px-4 py-2 text-xs whitespace-nowrap ${OPCAO2_CLASSES.peachCta}`}
                >
                  Confirmar Sessão
                </button>
              </div>
            </form>
          )}

          {reservaConfirmada && (
            <div className="mt-5 rounded-2xl border border-[#2F6F4E]/40 bg-[#A3BE8C]/20 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#2E241D]">
                <CheckCircle2 className="h-5 w-5 text-[#2F6F4E] shrink-0" />
                <span>
                  Sessão confirmada em memória! Veja na Agenda de Hoje e no CRM Kanban.
                </span>
              </div>
              <Link
                href="/demo/painel?nicho=psicologia"
                className={`px-4 py-2 text-xs whitespace-nowrap ${OPCAO2_CLASSES.peachCta}`}
              >
                Abrir Painel do Consultório
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="font-serif text-2xl font-bold text-[#2E241D]">Dúvidas Frequentes</h2>
          <div className="mt-4 space-y-2">
            {FAQS.map((f, idx) => (
              <div
                key={f.pergunta}
                className="rounded-2xl border border-[#DFD2BA] bg-[#FFFDF9] p-4"
              >
                <button
                  type="button"
                  onClick={() => setFaqAberta(faqAberta === idx ? null : idx)}
                  className="flex w-full items-center justify-between gap-2 text-left text-sm font-bold text-[#2E241D] cursor-pointer"
                >
                  <span>{f.pergunta}</span>
                  <ChevronDown
                    className={`h-4 w-4 transition ${faqAberta === idx ? 'rotate-180' : ''}`}
                  />
                </button>
                {faqAberta === idx && (
                  <p className="mt-2 text-xs leading-relaxed text-[#5C4B3E]">{f.resposta}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-[#DFD2BA] bg-[#FFFDF9] py-6 text-center text-xs text-[#5C4B3E]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
          <span className="inline-flex items-center gap-1.5">
            <HeartHandshake className="h-4 w-4 text-[#C25E2E]" />
            FlowAgenda • Vitrine Psicologia (Modo Demonstração)
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            Atendimento presencial e online
          </span>
        </div>
      </footer>
    </div>
  );
}
