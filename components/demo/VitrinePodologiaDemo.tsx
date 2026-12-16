'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Footprints,
  Star,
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

interface VitrinePodologiaDemoProps {
  onSelectNicho: (nicho: DemoNichoId) => void;
}

const DORES_PACIENTES = [
  {
    id: 'dor_pisar',
    titulo: 'Dor ao pisar, calosidade ou unha encravada incomodando',
    protocolo: 'Podoprofilaxia & Desencravamento Sem Trauma',
    beneficio: 'Alívio imediato com instrumental estéril e técnica delicada.',
    termoBusca: 'Unha',
  },
  {
    id: 'esterilizacao',
    titulo: 'Preocupação com esterilização, higiene e segurança do procedimento',
    protocolo: 'Biossegurança Rigorosa & Autoclave',
    beneficio: 'Materiais embalados individualmente e descartáveis abertos na sua frente.',
    termoBusca: 'Podoprofilaxia',
  },
  {
    id: 'pes_sensiveis',
    titulo: 'Necessidade de cuidado preventivo recorrente (inclusive pés sensíveis)',
    protocolo: 'Acompanhamento Preventivo & Pés Diabéticos',
    beneficio: 'Alertas clínicos destacados na ficha e retorno programado para evitar complicações.',
    termoBusca: 'Diabético',
  },
  {
    id: 'recuperacao',
    titulo: 'Dúvida sobre tempo de recuperação e cuidados após a sessão',
    protocolo: 'Orientações Domiciliares Claras & Retorno Guiado',
    beneficio: 'Resumo prático pós-atendimento com cuidados de calçado e curativo.',
    termoBusca: 'Todos',
  },
] as const;

const ESPECIALISTAS_PODO = [
  {
    nome: 'Dra. Patrícia Lemos',
    registro: 'Podóloga Clínica • Pés Sensíveis & Diabéticos',
    foco: 'Podoprofilaxia preventiva, calosidades e cuidado seguro',
  },
  {
    nome: 'Dr. Marcelo Ribeiro',
    registro: 'Podólogo • Onicocriptose & Órteses',
    foco: 'Desencravamento indolor e correção ungueal',
  },
  {
    nome: 'Camila Teixeira',
    registro: 'Podóloga • Laserterapia & Hidratação',
    foco: 'Recuperação ungueal e prevenção de fissuras',
  },
];

const DEPOIMENTOS = [
  {
    nome: 'Sônia Carvalho',
    texto: 'Cheguei sem conseguir calçar o sapato por causa da unha encravada. Saí andando sem dor no mesmo dia.',
  },
  {
    nome: 'José Roberto',
    texto: 'Sou diabético e precisava de confiança. Tudo esterilizado em autoclave e ficha super organizada.',
  },
  {
    nome: 'Luciana Prado',
    texto: 'Agendamento rápido com PIN, pontualidade e orientações claras para cuidar em casa.',
  },
];

const FAQS = [
  {
    pergunta: 'Os materiais são esterilizados em autoclave?',
    resposta: 'Sim. Todo instrumental metálico passa por autoclave com embalagem individual aberta na presença do paciente.',
  },
  {
    pergunta: 'Atendem pacientes diabéticos ou com pés sensíveis?',
    resposta: 'Sim, com protocolo preventivo específico e alertas clínicos destacados na ficha.',
  },
  {
    pergunta: 'O agendamento aparece no painel da clínica demo?',
    resposta: 'Sim! Ao confirmar com o PIN em memória, a reserva aparece na Agenda de Hoje e no CRM Kanban em /demo/painel?nicho=podologia.',
  },
];

const HORARIOS_DEMO = ['09:00', '10:30', '14:00', '15:30', '17:00', '18:00'];

function formatarBRL(valor: number): string {
  if (valor <= 0) return 'Gratuito';
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function VitrinePodologiaDemo({ onSelectNicho }: VitrinePodologiaDemoProps) {
  const { preset } = useMemo(() => obterPresetDemoNicho('podologia'), []);
  const heroImage = '/images/nichos/podologia.jpg';

  const [dorSelecionada, setDorSelecionada] = useState<string>(DORES_PACIENTES[0].id);
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>('Todos');
  const [servicoSelecionado, setServicoSelecionado] = useState(preset.servicos[0]);
  const [profissionalSelecionado, setProfissionalSelecionado] = useState(ESPECIALISTAS_PODO[0]);
  const [horarioSelecionado, setHorarioSelecionado] = useState(HORARIOS_DEMO[0]);
  const [nomePaciente, setNomePaciente] = useState('');
  const [telefonePaciente, setTelefonePaciente] = useState('');
  const [pinGerado, setPinGerado] = useState<string | null>(null);
  const [pinDigitado, setPinDigitado] = useState('');
  const [reservaConfirmada, setReservaConfirmada] = useState(false);
  const [faqAberta, setFaqAberta] = useState<number | null>(0);

  const dorAtual = DORES_PACIENTES.find((d) => d.id === dorSelecionada) ?? DORES_PACIENTES[0];

  const servicosFiltrados = useMemo(() => {
    if (categoriaFiltro === 'Todos') return preset.servicos;
    return preset.servicos.filter((s) =>
      s.nome.toLowerCase().includes(categoriaFiltro.toLowerCase())
    );
  }, [categoriaFiltro, preset.servicos]);

  const handleSelecionarDor = (dorId: string, termoBusca: string) => {
    setDorSelecionada(dorId);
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

    salvarReservaDemoMemoria('podologia', {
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
            <a href="#dores" className="hover:text-[#C25E2E] whitespace-nowrap">Dores & Soluções</a>
            <a href="#estrutura" className="hover:text-[#C25E2E] whitespace-nowrap">Estrutura</a>
            <a href="#cuidados" className="hover:text-[#C25E2E] whitespace-nowrap">Cuidados</a>
            <a href="#agendar" className="hover:text-[#C25E2E] whitespace-nowrap">Agendar</a>
          </nav>

          <div className="flex items-center gap-2">
            <select
              aria-label="Trocar nicho de demonstração"
              value="podologia"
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
              href="/demo/painel?nicho=podologia"
              className={`px-3 py-1.5 text-xs whitespace-nowrap ${OPCAO2_CLASSES.peachCta}`}
            >
              <span>Ver Painel</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero de Alta Conversão */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D99B72] bg-[#FCE9D8] px-3 py-1 text-xs font-bold text-[#8F3F1A] whitespace-nowrap">
              <Star className="h-3.5 w-3.5 fill-[#C25E2E] text-[#C25E2E]" />
              <span>5.0★ no Google • Podologia Clínica & Preventiva</span>
            </div>

            <h1 className="font-serif text-3xl font-bold leading-tight text-[#2E241D] sm:text-5xl">
              Alívio imediato, biossegurança rigorosa e cuidado para caminhar sem dor.
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[#5C4B3E] sm:text-base">
              Atendimento podológico humanizado com instrumental esterilizado em autoclave, ficha preventiva completa e agendamento com PIN.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#agendar"
                className={`px-5 py-3 text-sm whitespace-nowrap ${OPCAO2_CLASSES.peachCta}`}
              >
                <Calendar className="h-4 w-4" />
                <span>Agendar Atendimento</span>
              </a>
              <a
                href="#cuidados"
                className="inline-flex items-center gap-2 rounded-full border border-[#DFD2BA] bg-[#FFFDF9] px-5 py-3 text-sm font-semibold text-[#2E241D] hover:bg-[#F3E2CA] whitespace-nowrap"
              >
                <span>Ver Procedimentos & Valores</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-[#DFD2BA] bg-[#FFFDF9] p-2 shadow-xl">
              <img
                src={heroImage}
                alt="Clínica de podologia moderna e atendimento cuidadoso"
                className="h-72 w-full rounded-2xl object-cover sm:h-96"
              />
              <div className="mt-2 flex items-center justify-between rounded-xl bg-[#FAF3EC] px-3.5 py-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#2E241D]">
                  <ShieldCheck className="h-4 w-4 text-[#2F6F4E]" />
                  Autoclave & Materiais Descartáveis
                </span>
                <span className="font-mono font-bold text-[#C25E2E] tabular-nums">5.0★</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Matriz Interativa de 4 Dores Reais */}
      <section id="dores" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C25E2E]">
            Alívio e prevenção
          </span>
          <h2 className="mt-1 font-serif text-2xl font-bold text-[#2E241D] sm:text-3xl">
            O que está incomodando os seus pés hoje?
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
            {DORES_PACIENTES.map((dor) => {
              const ativa = dor.id === dorSelecionada;
              return (
                <button
                  key={dor.id}
                  type="button"
                  onClick={() => handleSelecionarDor(dor.id, dor.termoBusca)}
                  className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                    ativa
                      ? 'border-[#C87D55] bg-gradient-to-br from-[#FCE9D8] to-[#F4D3B8] shadow-md'
                      : 'border-[#DFD2BA] bg-[#FFFDF9] hover:bg-[#FAF3EC]'
                  }`}
                >
                  <p className="text-sm font-bold text-[#2E241D]">{dor.titulo}</p>
                  <p className="mt-1.5 text-xs text-[#5C4B3E]">{dor.protocolo}</p>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-[#DFD2BA] bg-[#FFFDF9] p-6 shadow-sm lg:col-span-5 flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCE9D8] px-3 py-1 text-[11px] font-bold text-[#8F3F1A] whitespace-nowrap">
                <Sparkles className="h-3 w-3" />
                Protocolo Recomendado
              </span>
              <h3 className="mt-3 font-serif text-xl font-bold text-[#2E241D]">
                {dorAtual.protocolo}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5C4B3E]">{dorAtual.beneficio}</p>
            </div>
            <a
              href="#agendar"
              className={`mt-5 w-full justify-center py-2.5 text-xs whitespace-nowrap ${OPCAO2_CLASSES.peachCta}`}
            >
              <span>Agendar este cuidado</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Estrutura & Especialistas */}
      <section id="estrutura" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h2 className="font-serif text-2xl font-bold text-[#2E241D] sm:text-3xl">
          Biossegurança & Especialistas
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {ESPECIALISTAS_PODO.map((esp) => (
            <div
              key={esp.nome}
              className="rounded-2xl border border-[#DFD2BA] bg-[#FFFDF9] p-5 shadow-sm"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-[#C25E2E]">
                <Award className="h-4 w-4" />
                <span>Podologia</span>
              </div>
              <h3 className="mt-2 font-serif text-lg font-bold text-[#2E241D]">{esp.nome}</h3>
              <p className="text-xs font-semibold text-[#5C4B3E]">{esp.registro}</p>
              <p className="mt-2 text-xs text-[#4C566A]">{esp.foco}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Catálogo de Procedimentos */}
      <section id="cuidados" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl font-bold text-[#2E241D] sm:text-3xl">
            Procedimentos & Valores Transparentes
          </h2>
          <div className="flex flex-wrap gap-2">
            {['Todos', 'Podoprofilaxia', 'Unha', 'Órtese'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoriaFiltro(cat)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  categoriaFiltro === cat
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
                    Atendimento com instrumental estéril e orientações domiciliares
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
            Procedimento selecionado: <strong>{servicoSelecionado.nome}</strong> •{' '}
            <span className="tabular-nums">{formatarBRL(servicoSelecionado.preco)}</span>
          </p>

          <form onSubmit={handleGerarPin} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#2E241D]">Nome do paciente *</label>
              <input
                type="text"
                required
                value={nomePaciente}
                onChange={(e) => setNomePaciente(e.target.value)}
                placeholder="Ex: Sônia Carvalho"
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
              <label className="mb-1 block text-xs font-bold text-[#2E241D]">Podólogo(a)</label>
              <select
                value={profissionalSelecionado.nome}
                onChange={(e) => {
                  const found = ESPECIALISTAS_PODO.find((p) => p.nome === e.target.value);
                  if (found) setProfissionalSelecionado(found);
                }}
                className="w-full rounded-xl border border-[#DFD2BA] bg-[#FAF3EC] px-3.5 py-2.5 text-sm text-[#2E241D]"
              >
                {ESPECIALISTAS_PODO.map((p) => (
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
                  Confirmar Atendimento
                </button>
              </div>
            </form>
          )}

          {reservaConfirmada && (
            <div className="mt-5 rounded-2xl border border-[#2F6F4E]/40 bg-[#A3BE8C]/20 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#2E241D]">
                <CheckCircle2 className="h-5 w-5 text-[#2F6F4E] shrink-0" />
                <span>
                  Atendimento confirmado em memória! Veja na Agenda de Hoje e no CRM Kanban.
                </span>
              </div>
              <Link
                href="/demo/painel?nicho=podologia"
                className={`px-4 py-2 text-xs whitespace-nowrap ${OPCAO2_CLASSES.peachCta}`}
              >
                Abrir Painel da Clínica
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Depoimentos & FAQ */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#2E241D]">
            O que dizem nossos pacientes
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {DEPOIMENTOS.map((d) => (
              <div
                key={d.nome}
                className="rounded-2xl border border-[#DFD2BA] bg-[#FFFDF9] p-5 text-xs leading-relaxed text-[#5C4B3E]"
              >
                <div className="mb-2 flex items-center gap-1 text-[#C25E2E]">
                  <Star className="h-3.5 w-3.5 fill-[#C25E2E]" />
                  <Star className="h-3.5 w-3.5 fill-[#C25E2E]" />
                  <Star className="h-3.5 w-3.5 fill-[#C25E2E]" />
                  <Star className="h-3.5 w-3.5 fill-[#C25E2E]" />
                  <Star className="h-3.5 w-3.5 fill-[#C25E2E]" />
                </div>
                <p>&ldquo;{d.texto}&rdquo;</p>
                <p className="mt-3 font-bold text-[#2E241D]">{d.nome}</p>
              </div>
            ))}
          </div>
        </div>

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
            FlowAgenda • Vitrine Podologia (Modo Demonstração)
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            Atendimento com hora marcada
          </span>
        </div>
      </footer>
    </div>
  );
}
