'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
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
import { OPCAO2_CLASSES } from '@/lib/theme-opcao2';
import {
  DEMO_NICHOS_LISTA,
  obterPresetDemoNicho,
  salvarReservaDemoMemoria,
  type DemoNichoId,
} from '@/lib/demo-painel-data';
import { NICHO_MEDIA } from '@/src/config/nicho-media';
import {
  VITRINE_EDITORIAL_PRESETS,
  type VitrineEditorialPreset,
} from '@/src/config/vitrine-demo-presets';
import { DemoImage } from '@/components/demo/DemoImage';

interface VitrineEditorialPremiumDemoProps {
  nicho: keyof typeof VITRINE_EDITORIAL_PRESETS;
  onSelectNicho: (nicho: DemoNichoId) => void;
}

function formatarBRL(valor: number): string {
  if (valor <= 0) return 'Gratuito';
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function VitrineEditorialPremiumDemo({
  nicho,
  onSelectNicho,
}: VitrineEditorialPremiumDemoProps) {
  const editorial: VitrineEditorialPreset = VITRINE_EDITORIAL_PRESETS[nicho];
  const media = NICHO_MEDIA[editorial.mediaKey];
  const { preset } = useMemo(() => obterPresetDemoNicho(editorial.nichoId), [editorial.nichoId]);

  const [dorSelecionadaId, setDorSelecionadaId] = useState<string>(editorial.dores[0].id);
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>('Todos');
  const [servicoSelecionado, setServicoSelecionado] = useState(preset.servicos[0]);
  const [especialistaSelecionado, setEspecialistaSelecionado] = useState(editorial.especialistas[0]);
  const [horarioSelecionado, setHorarioSelecionado] = useState(editorial.horarios[0]);
  const [nomePessoa, setNomePessoa] = useState('');
  const [telefonePessoa, setTelefonePessoa] = useState('');
  const [pinGerado, setPinGerado] = useState<string | null>(null);
  const [pinDigitado, setPinDigitado] = useState('');
  const [reservaConfirmada, setReservaConfirmada] = useState(false);
  const [faqAberta, setFaqAberta] = useState<number | null>(0);

  const dorAtual =
    editorial.dores.find((d) => d.id === dorSelecionadaId) ?? editorial.dores[0];

  const servicosFiltrados = useMemo(() => {
    if (categoriaFiltro === 'Todos') return preset.servicos;
    return preset.servicos.filter((s) =>
      s.nome.toLowerCase().includes(categoriaFiltro.toLowerCase())
    );
  }, [categoriaFiltro, preset.servicos]);

  const handleSelecionarDor = (dorId: string, termoBusca: string) => {
    setDorSelecionadaId(dorId);
    if (termoBusca !== 'Todos') {
      const match = preset.servicos.find((s) =>
        s.nome.toLowerCase().includes(termoBusca.toLowerCase())
      );
      if (match) setServicoSelecionado(match);
    }
  };

  const handleGerarPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomePessoa.trim()) return;
    const novoPin = String(Math.floor(1000 + Math.random() * 9000));
    setPinGerado(novoPin);
    setPinDigitado(novoPin);
    setReservaConfirmada(false);
  };

  const handleConfirmarPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinGerado || pinDigitado.trim() !== pinGerado) return;

    salvarReservaDemoMemoria(editorial.nichoId, {
      id: `demo-sync-${Date.now()}`,
      clienteNome: `${nomePessoa.trim()} (Reserva Demo)`,
      servico: servicoSelecionado.nome,
      profissional: especialistaSelecionado.nome,
      horario: horarioSelecionado,
      valor: servicoSelecionado.preco,
      status: 'confirmado',
    });
    setReservaConfirmada(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF3EC] text-[#2E241D]">
      {/* Barra Superior de Controle da Demo (Alto Contraste) */}
      <div className="border-b border-[#3B4252] bg-[#241F1C] text-[#FAF3EC]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="font-serif text-base font-bold tracking-tight text-[#FAF3EC]">
              FlowAgenda
            </span>
            <span className="rounded-full border border-[#D99B72]/50 bg-[#C25E2E]/25 px-2.5 py-0.5 text-[11px] font-bold text-[#FCE9D8] whitespace-nowrap">
              Modo Demonstração
            </span>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Trocar nicho de demonstração"
              value={editorial.nichoId}
              onChange={(e) => onSelectNicho(e.target.value as DemoNichoId)}
              className="rounded-xl border border-[#4C566A] bg-[#2E3440] px-2.5 py-1.5 text-xs font-semibold text-[#ECEFF4] focus:border-[#D99B72] focus:outline-none"
            >
              {DEMO_NICHOS_LISTA.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.rotulo}
                </option>
              ))}
            </select>
            <Link
              href={`/demo/painel?nicho=${editorial.painelQuery}`}
              className={`px-3 py-1.5 text-xs whitespace-nowrap ${OPCAO2_CLASSES.peachCta}`}
            >
              <span>Ver Painel</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Cabeçalho Institucional do Estabelecimento Demo */}
      <header className="sticky top-0 z-40 border-b border-[#E5D4C3] bg-[#FFFDF9]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#C25E2E] bg-gradient-to-br from-[#FCE9D8] to-[#F4D3B8] font-serif text-sm font-bold text-[#2E241D]">
              {editorial.iniciais}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate font-serif text-base font-bold text-[#2E241D] sm:text-lg">
                  {editorial.nomeEstabelecimento}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#FCE9D8] px-2 py-0.5 text-[10px] font-bold text-[#9E471E] whitespace-nowrap">
                  <Star className="h-3 w-3 fill-[#C25E2E] text-[#C25E2E]" />
                  Google 5.0★
                </span>
              </div>
              <p className="truncate text-[11px] text-[#5C4B3E]">
                {editorial.subtituloEstabelecimento}
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-5 text-xs font-semibold text-[#5C4B3E]">
            <a href="#estrutura" className="hover:text-[#C25E2E] whitespace-nowrap">
              {editorial.labelEstrutura}
            </a>
            <a href="#servicos" className="hover:text-[#C25E2E] whitespace-nowrap">
              {editorial.labelServicos}
            </a>
            <a
              href="#agendar"
              className="rounded-full border border-[#C87D55] bg-[#FCE9D8] px-3.5 py-1.5 font-bold text-[#8F3F1A] hover:brightness-95 whitespace-nowrap"
            >
              Agendar Avaliação
            </a>
          </nav>
        </div>
      </header>

      {/* Hero em 2 Colunas (12 cols) */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D99B72] bg-[#FCE9D8] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#9E471E] whitespace-nowrap">
              <Sparkles className="h-3.5 w-3.5" />
              {editorial.heroPilula}
            </span>

            <h1 className="font-serif text-3xl font-bold leading-[1.09] text-[#2E241D] sm:text-5xl">
              {editorial.heroTitulo}
            </h1>

            <p className="text-sm leading-relaxed text-[#5C4B3E] sm:text-base">
              {editorial.heroSubtitulo}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#agendar"
                className={`px-5 py-3 text-sm whitespace-nowrap ${OPCAO2_CLASSES.peachCta}`}
              >
                <span>Agendar Avaliação com PIN</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#servicos"
                className="inline-flex items-center gap-2 rounded-full border border-[#DFD2BA] bg-[#FFFDF9] px-5 py-3 text-sm font-semibold text-[#2E241D] hover:bg-[#F3E2CA] whitespace-nowrap"
              >
                <span>Ver {editorial.labelServicos} & Valores</span>
              </a>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {editorial.selosConfianca.map((selo) => (
                <span
                  key={selo}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D4C3] bg-[#FFFDF9] px-3 py-1 text-[11px] font-semibold text-[#2E241D] whitespace-nowrap"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#3E6E4E]" />
                  {selo}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-3xl border-2 border-[#E5D4C3] bg-[#FFFDF9] p-3 shadow-xl">
              <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
                <span className="rounded-full bg-[#FAF3EC] px-3 py-1 text-[11px] font-bold text-[#5C4B3E] whitespace-nowrap">
                  {editorial.badgeTopo}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF5EF] px-3 py-1 text-[11px] font-bold text-[#3E6E4E] whitespace-nowrap">
                  ● Horário livre hoje
                </span>
              </div>

              <div className="relative overflow-hidden rounded-2xl">
                <DemoImage
                  src={media.hero}
                  alt={editorial.nomeEstabelecimento}
                  priority
                  className="h-[360px] w-full sm:h-[400px]"
                />
                <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5D4C3] bg-[#FFFDF9]/95 px-4 py-3 backdrop-blur-sm shadow-lg">
                  <div>
                    <p className="font-serif text-sm font-bold text-[#2E241D]">
                      {editorial.especialistaDestaque}
                    </p>
                    <p className="text-[11px] text-[#5C4B3E]">{editorial.registroDestaque}</p>
                  </div>
                  <span className="rounded-full bg-[#241F1C] px-3 py-1 text-[11px] font-bold text-[#FAF3EC] whitespace-nowrap">
                    {editorial.badgeFotoPrincipal}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Matriz Interativa de 4 Dores + Painel Dinâmico do Protocolo Recomendado */}
      <section id="dores" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-[#9E471E]">
            Atendimento personalizado
          </span>
          <h2 className="mt-1 font-serif text-2xl font-bold text-[#2E241D] sm:text-3xl">
            Qual é a sua principal necessidade hoje?
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {editorial.dores.map((dor) => {
            const ativa = dor.id === dorSelecionadaId;
            return (
              <button
                key={dor.id}
                type="button"
                onClick={() => handleSelecionarDor(dor.id, dor.termoBusca)}
                className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                  ativa
                    ? 'border-[#C25E2E] bg-[#FCE9D8] shadow-md'
                    : 'border-[#E5D4C3] bg-[#FFFDF9] hover:bg-[#FAF3EC]'
                }`}
              >
                <span className="font-mono text-xs font-bold text-[#C25E2E] tabular-nums">
                  {dor.numero}
                </span>
                <h3 className="mt-1.5 font-serif text-base font-bold text-[#2E241D]">
                  {dor.titulo}
                </h3>
                <p className="mt-1 text-xs text-[#5C4B3E]">{dor.descricao}</p>
              </button>
            );
          })}
        </div>

        {/* Banner Completo do Protocolo Recomendado */}
        <div className="mt-5 rounded-3xl border-2 border-[#C25E2E] bg-gradient-to-br from-[#FFFDF9] via-[#FAF3EC] to-[#FCE9D8] p-6 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="rounded-full bg-[#241F1C] px-3 py-1 text-[11px] font-bold text-[#FAF3EC] whitespace-nowrap">
              Protocolo Recomendado
            </span>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold tabular-nums">
              <span className="rounded-full border border-[#E5D4C3] bg-[#FFFDF9] px-3 py-1 text-[#2E241D] whitespace-nowrap">
                Tempo médio: {dorAtual.tempoMedio}
              </span>
              <span className="rounded-full border border-[#E5D4C3] bg-[#FFFDF9] px-3 py-1 text-[#C25E2E] whitespace-nowrap">
                {formatarBRL(servicoSelecionado.preco)}
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <h3 className="font-serif text-xl font-bold text-[#2E241D] sm:text-2xl">
                {dorAtual.protocolo}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5C4B3E]">
                {dorAtual.explicacao}
              </p>
            </div>
            <a
              href="#agendar"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#C25E2E] px-5 py-3 text-xs font-bold text-[#FFFDF9] hover:bg-[#9E471E] whitespace-nowrap"
            >
              <span>Reservar para este tratamento</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Galeria Assimétrica de Estrutura (3 Fotos) + Cards de Equipe com Retratos */}
      <section id="estrutura" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#9E471E]">
            Infraestrutura & Especialistas
          </span>
          <h2 className="mt-1 font-serif text-2xl font-bold text-[#2E241D] sm:text-3xl">
            {editorial.labelEstrutura}
          </h2>
        </div>

        {/* Grid Assimétrico 12 Colunas */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="overflow-hidden rounded-3xl border border-[#E5D4C3] bg-[#FFFDF9] p-2.5 lg:col-span-7">
            <DemoImage
              src={media.estrutura[0]}
              alt={editorial.legendasEstrutura[0]}
              className="h-64 w-full rounded-2xl sm:h-[340px]"
            />
            <p className="px-2 pt-2.5 pb-1 text-xs font-bold text-[#2E241D]">
              {editorial.legendasEstrutura[0]}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-[#E5D4C3] bg-[#FFFDF9] p-2.5">
              <DemoImage
                src={media.estrutura[1]}
                alt={editorial.legendasEstrutura[1]}
                className="h-36 w-full rounded-2xl"
              />
              <p className="px-2 pt-2 pb-0.5 text-xs font-bold text-[#2E241D]">
                {editorial.legendasEstrutura[1]}
              </p>
            </div>
            <div className="overflow-hidden rounded-3xl border border-[#E5D4C3] bg-[#FFFDF9] p-2.5">
              <DemoImage
                src={media.estrutura[2]}
                alt={editorial.legendasEstrutura[2]}
                className="h-36 w-full rounded-2xl"
              />
              <p className="px-2 pt-2 pb-0.5 text-xs font-bold text-[#2E241D]">
                {editorial.legendasEstrutura[2]}
              </p>
            </div>
          </div>
        </div>

        {/* 3 Cards de Especialistas com Retratos */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {editorial.especialistas.map((esp, idx) => (
            <div
              key={esp.nome}
              className="rounded-3xl border border-[#E5D4C3] bg-[#FFFDF9] p-5 shadow-sm"
            >
              <div className="flex items-center gap-3.5">
                <DemoImage
                  src={media.equipe[idx] || media.equipe[0]}
                  alt={esp.nome}
                  portrait
                  className="h-16 w-16 shrink-0 rounded-2xl border border-[#E5D4C3]"
                />
                <div className="min-w-0">
                  <h3 className="truncate font-serif text-base font-bold text-[#2E241D]">
                    {esp.nome}
                  </h3>
                  <p className="text-xs font-bold text-[#9E471E]">{esp.registro}</p>
                  <p className="truncate text-[11px] text-[#5C4B3E]">{esp.area}</p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#5C4B3E]">{esp.bio}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Catálogo de Serviços/Procedimentos */}
      <section id="servicos" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl font-bold text-[#2E241D] sm:text-3xl">
            {editorial.labelServicos} & Valores Transparentes
          </h2>
          <div className="flex flex-wrap gap-2">
            {editorial.categoriasFiltro.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoriaFiltro(cat)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  categoriaFiltro === cat
                    ? 'border-[#C25E2E] bg-[#FCE9D8] text-[#9E471E]'
                    : 'border-[#E5D4C3] bg-[#FFFDF9] text-[#5C4B3E]'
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
                    ? 'border-[#C25E2E] bg-[#FCE9D8]/50 shadow-md'
                    : 'border-[#E5D4C3] bg-[#FFFDF9]'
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
                    Atendimento individualizado com protocolo transparente
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-[#E5D4C3]/70">
                  <span className="inline-flex items-center gap-1 text-xs text-[#5C4B3E] tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {s.duracaoMinutos} min
                  </span>
                  <a
                    href="#agendar"
                    onClick={() => setServicoSelecionado(s)}
                    className="rounded-full border border-[#C25E2E] bg-[#FFFDF9] px-3.5 py-1.5 text-xs font-bold text-[#9E471E] hover:bg-[#FCE9D8] whitespace-nowrap"
                  >
                    Agendar →
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Agendamento Online com Validação por PIN */}
      <section id="agendar" className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="rounded-3xl border border-[#E5D4C3] bg-[#FFFDF9] p-6 sm:p-8 shadow-lg">
          <h2 className="font-serif text-2xl font-bold text-[#2E241D]">
            Agendamento Online com PIN (Simulação em Memória)
          </h2>
          <p className="mt-1 text-xs text-[#5C4B3E]">
            Selecionado: <strong>{servicoSelecionado.nome}</strong> •{' '}
            <span className="tabular-nums">{formatarBRL(servicoSelecionado.preco)}</span>
          </p>

          <form onSubmit={handleGerarPin} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#2E241D]">
                {editorial.labelPessoa} *
              </label>
              <input
                type="text"
                required
                value={nomePessoa}
                onChange={(e) => setNomePessoa(e.target.value)}
                placeholder={editorial.placeholderPessoa}
                className="w-full rounded-xl border border-[#E5D4C3] bg-[#FAF3EC] px-3.5 py-2.5 text-sm text-[#2E241D] focus:border-[#C25E2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#2E241D]">WhatsApp</label>
              <input
                type="tel"
                value={telefonePessoa}
                onChange={(e) => setTelefonePessoa(e.target.value)}
                placeholder="(31) 99999-0000"
                className="w-full rounded-xl border border-[#E5D4C3] bg-[#FAF3EC] px-3.5 py-2.5 text-sm tabular-nums text-[#2E241D] focus:border-[#C25E2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#2E241D]">Especialista</label>
              <select
                value={especialistaSelecionado.nome}
                onChange={(e) => {
                  const found = editorial.especialistas.find((p) => p.nome === e.target.value);
                  if (found) setEspecialistaSelecionado(found);
                }}
                className="w-full rounded-xl border border-[#E5D4C3] bg-[#FAF3EC] px-3.5 py-2.5 text-sm text-[#2E241D]"
              >
                {editorial.especialistas.map((p) => (
                  <option key={p.nome} value={p.nome}>
                    {p.nome}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#2E241D]">Horário</label>
              <div className="flex flex-wrap gap-1.5">
                {editorial.horarios.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHorarioSelecionado(h)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold tabular-nums whitespace-nowrap cursor-pointer ${
                      horarioSelecionado === h
                        ? 'border-[#C25E2E] bg-[#FCE9D8] text-[#9E471E]'
                        : 'border-[#E5D4C3] bg-[#FAF3EC] text-[#5C4B3E]'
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
              className="mt-5 rounded-2xl border border-[#C25E2E] bg-[#FCE9D8]/60 p-4 space-y-3"
            >
              <p className="text-xs font-bold text-[#2E241D]">
                PIN simulado gerado: <span className="font-mono text-sm tabular-nums">{pinGerado}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={pinDigitado}
                  onChange={(e) => setPinDigitado(e.target.value)}
                  className="rounded-xl border border-[#E5D4C3] bg-[#FFFFFF] px-3 py-2 text-sm font-mono tabular-nums"
                />
                <button
                  type="submit"
                  className={`px-4 py-2 text-xs whitespace-nowrap ${OPCAO2_CLASSES.peachCta}`}
                >
                  Confirmar Agendamento
                </button>
              </div>
            </form>
          )}

          {reservaConfirmada && (
            <div className="mt-5 rounded-2xl border border-[#3E6E4E]/40 bg-[#EDF5EF] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#2E241D]">
                <CheckCircle2 className="h-5 w-5 text-[#3E6E4E] shrink-0" />
                <span>
                  Agendamento confirmado em memória! Veja na Agenda de Hoje e no CRM Kanban.
                </span>
              </div>
              <Link
                href={`/demo/painel?nicho=${editorial.painelQuery}`}
                className={`px-4 py-2 text-xs whitespace-nowrap ${OPCAO2_CLASSES.peachCta}`}
              >
                Abrir Painel
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Depoimentos 5.0★ (2 colunas) + FAQ Acordeão (4 perguntas) */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#2E241D]">
            Avaliações Google 5.0★
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {editorial.depoimentos.map((d, i) => (
              <div
                key={`${d.nome}-${i}`}
                className="rounded-2xl border border-[#E5D4C3] bg-[#FFFDF9] p-5 text-xs leading-relaxed text-[#5C4B3E]"
              >
                <div className="mb-2 flex items-center gap-1 text-[#C25E2E]">
                  <Star className="h-3.5 w-3.5 fill-[#C25E2E]" />
                  <Star className="h-3.5 w-3.5 fill-[#C25E2E]" />
                  <Star className="h-3.5 w-3.5 fill-[#C25E2E]" />
                  <Star className="h-3.5 w-3.5 fill-[#C25E2E]" />
                  <Star className="h-3.5 w-3.5 fill-[#C25E2E]" />
                </div>
                <p>&ldquo;{d.texto}&rdquo;</p>
                <p className="mt-3 font-bold text-[#2E241D]">
                  {d.nome} • <span className="font-normal text-[#5C4B3E]">{d.servico}</span>
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="max-w-3xl">
          <h2 className="font-serif text-2xl font-bold text-[#2E241D]">Dúvidas Frequentes</h2>
          <div className="mt-4 space-y-2">
            {editorial.faqs.map((f, idx) => (
              <div
                key={f.pergunta}
                className="rounded-2xl border border-[#E5D4C3] bg-[#FFFDF9] p-4"
              >
                <button
                  type="button"
                  onClick={() => setFaqAberta(faqAberta === idx ? null : idx)}
                  className="flex w-full items-center justify-between gap-2 text-left text-sm font-bold text-[#2E241D] cursor-pointer"
                >
                  <span>{f.pergunta}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition ${faqAberta === idx ? 'rotate-180' : ''}`}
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

      <footer className="border-t border-[#E5D4C3] bg-[#FFFDF9] py-6 text-center text-xs text-[#5C4B3E]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
          <span className="inline-flex items-center gap-1.5">
            <HeartHandshake className="h-4 w-4 text-[#C25E2E]" />
            {editorial.nomeEstabelecimento} • Powered by FlowAgenda (Modo Demonstração)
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
