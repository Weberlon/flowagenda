'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Users,
  Sparkles,
  CheckCircle2,
  Clock,
  ArrowLeft,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  DollarSign,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import {
  DEMO_MODULO_DADOS_INICIAIS,
  DEMO_NICHOS_LISTA,
  obterPresetDemoNicho,
  type DemoAgendamentoItem,
  type DemoClienteKanban,
  type DemoNichoId,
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

const COLUNAS_KANBAN: Array<{ id: DemoClienteKanban['etapa']; cor: string }> = [
  { id: 'lead', cor: '#88C0D0' },
  { id: 'agendado', cor: '#EBCB8B' },
  { id: 'atendido', cor: '#A3BE8C' },
  { id: 'no_show', cor: '#BF616A' },
  { id: 'fidelizado', cor: '#B48EAD' },
];

function formatBRL(valor: number): string {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function DemoPainelClient() {
  const [nicho, setNicho] = useState<DemoNichoId>('podologia');
  const [aba, setAba] = useState<AbaDemoPainel>('agenda');
  const [{ preset, dict }, setDadosAtuais] = useState(() =>
    obterPresetDemoNicho('podologia')
  );
  const [agendamentos, setAgendamentos] = useState<DemoAgendamentoItem[]>(
    () => obterPresetDemoNicho('podologia').preset.agendamentosHoje
  );
  const [clientes, setClientes] = useState<DemoClienteKanban[]>(
    () => obterPresetDemoNicho('podologia').preset.clientes
  );
  const [avisoSimulado, setAvisoSimulado] = useState<string | null>(null);

  // Estado em memória dos módulos especializados por nicho
  const [moduloClienteAtivo, setModuloClienteAtivo] = useState<DemoClienteKanban | null>(null);
  const [odontoPorCliente, setOdontoPorCliente] = useState<Record<string, OdontogramaDemoData>>({});
  const [esteticaPorCliente, setEsteticaPorCliente] = useState<Record<string, MapaEsteticoDemoData>>({});
  const [psicoPorCliente, setPsicoPorCliente] = useState<Record<string, ProntuarioPsicoDemoData>>({});
  const [petsPorCliente, setPetsPorCliente] = useState<Record<string, Pet[]>>({});
  const [podologiaPorCliente, setPodologiaPorCliente] = useState<Record<string, FichaPodologicaDemoData>>({});

  const rotuloBotaoModulo = useMemo(() => {
    switch (nicho) {
      case 'dentista':
        return 'Abrir Odontograma FDI';
      case 'clinica_estetica':
        return 'Abrir Mapa Estético';
      case 'psicologia':
        return 'Abrir Prontuário Sigiloso';
      case 'pet_shop':
        return 'Gerenciar Pets do Tutor';
      case 'podologia':
        return 'Abrir Ficha Podológica';
      default:
        return null;
    }
  }, [nicho]);

  const trocarNicho = (novoNicho: DemoNichoId) => {
    const novo = obterPresetDemoNicho(novoNicho);
    setNicho(novoNicho);
    setDadosAtuais(novo);
    setAgendamentos(novo.preset.agendamentosHoje);
    setClientes(novo.preset.clientes);
    setModuloClienteAtivo(null);
    setAvisoSimulado(
      `Simulação alternada para ${novo.preset.rotulo}. Todos os dados são fictícios e ficam apenas na memória.`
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
        `Sessão concluída (simulação): Kanban atualizado e pedido de avaliação Google bloqueado automaticamente pela regra de sigilo LGPD.`
      );
    } else {
      setAvisoSimulado(
        `${dict.agendamentoSingular} de ${ag.clienteNome} concluído (simulação): card movido no Kanban e avaliação 5★ agendada sem disparo real de WhatsApp.`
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
      `Card movido para "${dict.etapasKanban[novaEtapa]}" apenas na simulação local.`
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

  return (
    <div className="min-h-screen bg-[#242933] text-[#ECEFF4] font-sans">
      {/* Faixa fixa de proteção do Modo Demo */}
      <div className="border-b border-[#88C0D0]/30 bg-[#2E3440] px-4 py-2.5 text-center text-xs text-[#D8DEE9]">
        <span className="font-bold text-[#88C0D0]">Modo Demonstração do Painel</span> — Dados 100% fictícios em memória. Nenhuma alteração grava no banco de dados nem dispara mensagens reais no WhatsApp.
      </div>

      {/* Cabeçalho */}
      <header className="border-b border-[#3B4252] bg-[#242933]/95 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#3B4252] bg-[#2E3440] px-3 py-1.5 text-xs font-semibold text-[#D8DEE9] hover:bg-[#3B4252] transition-colors shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Site</span>
            </Link>
            <BrandLogo variant="sm" showText={false} />
            <span className="font-bold text-xs sm:text-sm truncate">
              {preset.nomeEstabelecimento}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/demo"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-1.5 text-xs font-semibold text-[#ECEFF4] hover:bg-[#3B4252] transition-colors"
            >
              <span>Ver Visão do Cliente</span>
            </Link>
            <Link
              href="/#planos"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#88C0D0] px-4 py-2 text-xs font-black text-[#242933] hover:bg-[#88C0D0]/90 transition-colors"
            >
              <span>Ativar Agora</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Seletor de Nichos em Tempo Real */}
        <section className="rounded-2xl border border-[#4C566A] bg-[#2E3440] p-4 sm:p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h1 className="text-base sm:text-lg font-black text-[#ECEFF4]">
                Explore o Painel do Lojista por Segmento
              </h1>
              <p className="text-xs text-[#D8DEE9]/75">
                Clique em um nicho para ver o vocabulário, a agenda, o Kanban e o módulo clínico/pet adaptados automaticamente.
              </p>
            </div>
            <span className="self-start sm:self-auto rounded-lg border border-[#A3BE8C]/40 bg-[#A3BE8C]/15 px-3 py-1 text-[11px] font-mono font-bold text-[#A3BE8C]">
              Nicho ativo: {preset.rotulo}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {DEMO_NICHOS_LISTA.map((item) => {
              const ativo = nicho === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => trocarNicho(item.id)}
                  className={`rounded-xl px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${ativo
                      ? 'bg-[#88C0D0] text-[#2E3440]'
                      : 'border border-[#4C566A] bg-[#3B4252] text-[#ECEFF4] hover:bg-[#434C5E]'
                    }`}
                >
                  {item.rotulo}
                </button>
              );
            })}
          </div>
        </section>

        {avisoSimulado && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-[#88C0D0]/40 bg-[#88C0D0]/10 px-4 py-2.5 text-xs font-medium text-[#88C0D0]"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>{avisoSimulado}</span>
          </div>
        )}

        {/* KPIs Simulados */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#4C566A] bg-[#3B4252] p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-[#D8DEE9]/75">
              <span>Faturamento Previsto (Mês)</span>
              <DollarSign className="h-4 w-4 text-[#A3BE8C]" />
            </div>
            <p className="text-2xl font-black text-[#ECEFF4]">{formatBRL(preset.faturamentoMes)}</p>
          </div>

          <div className="rounded-2xl border border-[#4C566A] bg-[#3B4252] p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-[#D8DEE9]/75">
              <span>{dict.agendamentoPlural} no Mês</span>
              <Calendar className="h-4 w-4 text-[#88C0D0]" />
            </div>
            <p className="text-2xl font-black text-[#ECEFF4]">{preset.agendamentosMes}</p>
          </div>

          <div className="rounded-2xl border border-[#4C566A] bg-[#3B4252] p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-[#D8DEE9]/75">
              <span>Taxa de Comparecimento</span>
              <TrendingUp className="h-4 w-4 text-[#A3BE8C]" />
            </div>
            <p className="text-2xl font-black text-[#A3BE8C]">{preset.comparecimentoPct}%</p>
          </div>

          <div className="rounded-2xl border border-[#4C566A] bg-[#3B4252] p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-[#D8DEE9]/75">
              <span>Horas Economizadas no WhatsApp</span>
              <Clock className="h-4 w-4 text-[#EBCB8B]" />
            </div>
            <p className="text-2xl font-black text-[#ECEFF4]">{preset.horasEconomizadas}h</p>
          </div>
        </section>

        {/* Navegação de Abas */}
        <div className="flex flex-wrap gap-2 border-b border-[#3B4252] pb-3">
          {[
            { id: 'agenda', label: `Agenda de Hoje (${dict.agendamentoPlural})`, icon: Calendar },
            { id: 'kanban', label: `CRM & Kanban (${dict.clientePlural})`, icon: Users },
            { id: 'especialidade', label: `Módulo ${preset.rotulo}`, icon: Sparkles },
          ].map((item) => {
            const Icon = item.icon;
            const ativa = aba === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setAba(item.id as AbaDemoPainel)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${ativa
                    ? 'bg-[#88C0D0] text-[#2E3440]'
                    : 'border border-[#4C566A] bg-[#3B4252] text-[#ECEFF4] hover:bg-[#434C5E]'
                  }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Aba 1: Agenda de Hoje */}
        {aba === 'agenda' && (
          <section className="rounded-2xl border border-[#4C566A] bg-[#2E3440] p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#ECEFF4]">
                  Agenda de Hoje — {dict.profissionalPlural}
                </h2>
                <p className="text-xs text-[#D8DEE9]/70">
                  Clique em &ldquo;Concluir&rdquo; para simular a baixa na agenda e a movimentação automática no Kanban.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {agendamentos.map((ag) => (
                <div
                  key={ag.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#4C566A] bg-[#3B4252] p-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#88C0D0] bg-[#2E3440] px-2.5 py-1 rounded-lg">
                        {ag.horario}
                      </span>
                      <span className="font-bold text-sm text-[#ECEFF4]">{ag.clienteNome}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${ag.status === 'concluido'
                            ? 'bg-[#A3BE8C]/20 text-[#A3BE8C]'
                            : ag.status === 'confirmado'
                              ? 'bg-[#88C0D0]/20 text-[#88C0D0]'
                              : 'bg-[#EBCB8B]/20 text-[#EBCB8B]'
                          }`}
                      >
                        {ag.status === 'concluido'
                          ? 'Concluído'
                          : ag.status === 'confirmado'
                            ? 'Confirmado c/ PIN'
                            : 'Aguardando PIN (10 min)'}
                      </span>
                    </div>
                    <p className="text-xs text-[#D8DEE9]/80">
                      {ag.servico} • {dict.profissionalSingular}: <strong>{ag.profissional}</strong> •{' '}
                      <span className="font-mono text-[#A3BE8C]">{formatBRL(ag.valor)}</span>
                    </p>
                  </div>

                  {ag.status !== 'concluido' ? (
                    <button
                      type="button"
                      onClick={() => concluirAgendamentoDemo(ag)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#A3BE8C] px-4 py-2 text-xs font-bold text-[#2E3440] hover:bg-[#A3BE8C]/90 transition-colors cursor-pointer shrink-0"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Concluir {dict.agendamentoSingular}</span>
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-[#A3BE8C] shrink-0">
                      ✓ Finalizado na simulação
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Aba 2: CRM & Kanban */}
        {aba === 'kanban' && (
          <section className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {COLUNAS_KANBAN.map((col) => {
              const lista = totalClientesPorEtapa[col.id] || [];
              return (
                <div
                  key={col.id}
                  className="rounded-2xl border border-[#4C566A] bg-[#2E3440] p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-[#4C566A]/60 pb-2">
                    <span className="text-xs font-bold" style={{ color: col.cor }}>
                      {dict.etapasKanban[col.id]}
                    </span>
                    <span className="rounded-md bg-[#3B4252] px-2 py-0.5 font-mono text-[11px] font-bold">
                      {lista.length}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {lista.length === 0 ? (
                      <p className="text-[11px] text-[#D8DEE9]/50 italic py-4 text-center">
                        Nenhum card nesta etapa
                      </p>
                    ) : (
                      lista.map((c) => (
                        <div
                          key={c.id}
                          className="rounded-xl border border-[#4C566A] bg-[#3B4252] p-3 space-y-2"
                        >
                          <div>
                            <p className="text-xs font-bold text-[#ECEFF4]">{c.nome}</p>
                            <p className="text-[10px] font-mono text-[#D8DEE9]/60">{c.telefone}</p>
                          </div>

                          <p className="text-[11px] text-[#D8DEE9]/85 leading-snug">
                            {c.detalheNicho}
                          </p>

                          <div className="flex flex-wrap gap-1">
                            {c.tags.map((t) => (
                              <span
                                key={t}
                                className="rounded-md bg-[#2E3440] px-1.5 py-0.5 text-[10px] text-[#88C0D0]"
                              >
                                {t}
                              </span>
                            ))}
                          </div>

                          <select
                            aria-label={`Mover ${c.nome} de etapa`}
                            value={c.etapa}
                            onChange={(e) =>
                              moverEtapaKanbanDemo(
                                c.id,
                                e.target.value as DemoClienteKanban['etapa']
                              )
                            }
                            className="w-full rounded-lg border border-[#4C566A] bg-[#2E3440] px-2 py-1 text-[11px] text-[#ECEFF4]"
                          >
                            {COLUNAS_KANBAN.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {dict.etapasKanban[opt.id]}
                              </option>
                            ))}
                          </select>

                          {rotuloBotaoModulo && (
                            <button
                              type="button"
                              onClick={() => setModuloClienteAtivo(c)}
                              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#88C0D0]/40 bg-[#2E3440] px-2.5 py-1.5 text-[11px] font-bold text-[#88C0D0] hover:bg-[#434C5E] transition-colors cursor-pointer"
                            >
                              <Sparkles className="h-3 w-3" />
                              <span>{rotuloBotaoModulo}</span>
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

        {/* Aba 3: Módulo Especializado do Nicho */}
        {aba === 'especialidade' && (
          <section className="rounded-2xl border border-[#4C566A] bg-[#2E3440] p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="inline-block rounded-full border border-[#B48EAD]/40 bg-[#B48EAD]/15 px-3 py-0.5 text-[11px] font-bold text-[#B48EAD] mb-2">
                  {dict.historicoLabel}
                </span>
                <h2 className="text-lg font-bold text-[#ECEFF4]">
                  {preset.destaqueEspecialidade.titulo}
                </h2>
                <p className="text-xs text-[#D8DEE9]/75 mt-0.5">
                  {preset.destaqueEspecialidade.subtitulo}
                </p>
              </div>

              {rotuloBotaoModulo && clientes[0] && (
                <button
                  type="button"
                  onClick={() => setModuloClienteAtivo(clientes[0])}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#88C0D0] px-4 py-2.5 text-xs font-black text-[#242933] hover:bg-[#88C0D0]/90 transition-colors cursor-pointer shrink-0"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{rotuloBotaoModulo} ({clientes[0].nome})</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {preset.destaqueEspecialidade.itens.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[#4C566A] bg-[#3B4252] p-4 space-y-1.5"
                >
                  <p className="text-xs font-bold text-[#ECEFF4]">{item.label}</p>
                  <p
                    className={`text-xs font-semibold ${item.status === 'alerta'
                        ? 'text-[#EBCB8B]'
                        : item.status === 'destaque'
                          ? 'text-[#88C0D0]'
                          : 'text-[#A3BE8C]'
                      }`}
                  >
                    {item.valor}
                  </p>
                </div>
              ))}
            </div>
          </section>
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
            odontoPorCliente[moduloClienteAtivo.id] ?? DEMO_MODULO_DADOS_INICIAIS.odontograma
          }
          onDemoSave={(payload) => {
            setOdontoPorCliente((prev) => ({ ...prev, [moduloClienteAtivo.id]: payload }));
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
            esteticaPorCliente[moduloClienteAtivo.id] ?? DEMO_MODULO_DADOS_INICIAIS.mapaEstetico
          }
          onDemoSave={(payload) => {
            setEsteticaPorCliente((prev) => ({ ...prev, [moduloClienteAtivo.id]: payload }));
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
            psicoPorCliente[moduloClienteAtivo.id] ?? DEMO_MODULO_DADOS_INICIAIS.prontuarioPsico
          }
          onDemoSave={(payload) => {
            setPsicoPorCliente((prev) => ({ ...prev, [moduloClienteAtivo.id]: payload }));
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
            petsPorCliente[moduloClienteAtivo.id] ?? DEMO_MODULO_DADOS_INICIAIS.pets
          }
          onDemoChange={(pets) => {
            setPetsPorCliente((prev) => ({ ...prev, [moduloClienteAtivo.id]: pets }));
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
            setPodologiaPorCliente((prev) => ({ ...prev, [moduloClienteAtivo.id]: payload }));
            setAvisoSimulado(
              `Ficha podológica de ${moduloClienteAtivo.nome} atualizada na simulação em memória.`
            );
          }}
        />
      )}
    </div>
  );
}
