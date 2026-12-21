'use client';

import React, { useState, useTransition, useMemo, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient as createSupabaseBrowserClient } from '@/utils/supabase/client';
import { 
  ClienteCRM, 
  upsertCliente, 
  updateClienteEtapa, 
  updateClienteNotas, 
  deleteClienteAction,
  getClienteHistoricoNotas,
  deleteClienteHistoricoNota,
  toggleClienteAiPauseAction,
  toggleAiHandoffAction,
  sendManualInboxMessageAction,
  ClienteHistoricoNota
} from '@/app/actions/clientes';
import VoiceNoteRecorder from '@/components/crm/VoiceNoteRecorder';
import { getNicheDictionary } from '@/lib/niche-dictionary';
import { PetsManagerModal } from '@/components/dashboard/PetsManagerModal';
import { OdontogramaModal } from '@/components/dashboard/OdontogramaModal';
import { PatientAttachmentsSection } from '@/src/components/crm/PatientAttachmentsSection';
import { CsvMigrationWizard } from '@/src/components/import/CsvMigrationWizard';
import { MapaEsteticoModal } from '@/components/dashboard/MapaEsteticoModal';
import { ProntuarioPsicoModal } from '@/components/crm/ProntuarioPsicoModal';
import { FichaPodologicaModal } from '@/components/dashboard/FichaPodologicaModal';
import { PawPrint, Stethoscope, Sparkles, ShieldAlert, Calendar, Brain, Footprints } from 'lucide-react';

const SYSTEM_METADATA_KEYS = new Set([
  'ai_paused_until',
  'ai_handoff_updated_at',
  'last_followup_sent_at',
]);

interface ClientesClientProps {
  lojista: {
    id: string;
    nome_estabelecimento: string;
    slug_subdominio: string;
    business_niche?: string | null;
  };
  initialClientes: ClienteCRM[];
  kpis: {
    totalClientes: number;
    ltvTotal: number;
    clientesRecorrentes: number;
    totalAgendamentosGeral: number;
  };
}

export function ClientesClient({ lojista, initialClientes, kpis }: ClientesClientProps) {
  const router = useRouter();

  const dict = useMemo(
    () => getNicheDictionary(lojista.business_niche),
    [lojista.business_niche]
  );

  const etapasConfig = useMemo(
    () => [
      { id: 'lead', label: dict.etapasKanban.lead, cor: 'border-slate-500/50 text-slate-300', dot: 'bg-slate-400' },
      { id: 'agendado', label: dict.etapasKanban.agendado, cor: 'border-[#88C0D0]/60 text-[#88C0D0]', dot: 'bg-[#88C0D0]' },
      { id: 'atendido', label: dict.etapasKanban.atendido, cor: 'border-[#A3BE8C]/60 text-[#A3BE8C]', dot: 'bg-[#A3BE8C]' },
      { id: 'no_show', label: dict.etapasKanban.no_show, cor: 'border-[#BF616A]/60 text-[#BF616A]', dot: 'bg-[#BF616A]' },
      { id: 'fidelizado', label: dict.etapasKanban.fidelizado, cor: 'border-[#EBCB8B]/60 text-[#EBCB8B]', dot: 'bg-[#EBCB8B]' },
    ],
    [dict]
  );

  const tagsSugeridas = dict.sugestoesTags;

  const [clientes, setClientes] = useState<ClienteCRM[]>(initialClientes);

  useEffect(() => {
    setClientes(initialClientes);
  }, [initialClientes]);
  const [viewMode, setViewMode] = useState<'kanban' | 'lista'>('kanban');
  const [search, setSearch] = useState('');
  const [selectedEtapaFilter, setSelectedEtapaFilter] = useState<string>('todos');

  // Drawer Lateral de Detalhes
  const [activeCliente, setActiveCliente] = useState<ClienteCRM | null>(null);
  const [drawerNotas, setDrawerNotas] = useState('');
  const [drawerTags, setDrawerTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');
  const [drawerMetadata, setDrawerMetadata] = useState<{ key: string; value: string }[]>([]);
  const [newMetaKey, setNewMetaKey] = useState('');
  const [newMetaVal, setNewMetaVal] = useState('');
  const [historicoNotas, setHistoricoNotas] = useState<ClienteHistoricoNota[]>([]);
  const [loadingNotas, setLoadingNotas] = useState(false);
  const [isRecorderOpen, setIsRecorderOpen] = useState(false);
  const [manualMessageInput, setManualMessageInput] = useState('');
  const [handoffFeedback, setHandoffFeedback] = useState<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);
  const [isTogglingAi, setIsTogglingAi] = useState(false);
  const [isPendingHandoff, setIsPendingHandoff] = useState(false);

  // Modal Novo Cliente e Modais de Nicho
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [petModalCliente, setPetModalCliente] = useState<ClienteCRM | null>(null);
  const [odontogramaModalCliente, setOdontogramaModalCliente] = useState<ClienteCRM | null>(null);
  const [mapaEsteticoModalCliente, setMapaEsteticoModalCliente] = useState<ClienteCRM | null>(null);
  const [prontuarioPsicoModalCliente, setProntuarioPsicoModalCliente] = useState<ClienteCRM | null>(null);
  const [fichaPodologicaModalCliente, setFichaPodologicaModalCliente] = useState<ClienteCRM | null>(null);
  const [odontoResumoDrawer, setOdontoResumoDrawer] = useState<{
    alertaCritico: boolean;
    alergias?: string;
    retornoPrevisto?: string;
  } | null>(null);

  const supabaseBrowser = useMemo(() => createSupabaseBrowserClient(), []);

  const carregarResumoOdonto = useCallback(
    async (clienteId: string) => {
      if (!dict.features.hasOdontograma) {
        setOdontoResumoDrawer(null);
        return;
      }
      try {
        const { data } = await supabaseBrowser
          .from('fichas_clinicas')
          .select('dados_json')
          .eq('lojista_id', lojista.id)
          .eq('cliente_id', clienteId)
          .eq('tipo_ficha', 'odontograma')
          .maybeSingle();

        if (data?.dados_json) {
          const dj = data.dados_json as {
            anamnese?: { alertaCritico?: boolean; alergias?: string };
            retornoPrevisto?: string;
          };
          if (dj.anamnese?.alertaCritico || dj.retornoPrevisto) {
            setOdontoResumoDrawer({
              alertaCritico: Boolean(dj.anamnese?.alertaCritico),
              alergias: dj.anamnese?.alergias,
              retornoPrevisto: dj.retornoPrevisto,
            });
            return;
          }
        }
        setOdontoResumoDrawer(null);
      } catch {
        setOdontoResumoDrawer(null);
      }
    },
    [dict.features.hasOdontograma, lojista.id, supabaseBrowser]
  );

  useEffect(() => {
    if (activeCliente && dict.features.hasOdontograma) {
      carregarResumoOdonto(activeCliente.id);
    } else {
      setOdontoResumoDrawer(null);
    }
  }, [activeCliente, dict.features.hasOdontograma, carregarResumoOdonto]);
  const [novoNome, setNovoNome] = useState('');
  const [novoTelefone, setNovoTelefone] = useState('');
  const [novaEtapa, setNovaEtapa] = useState('lead');
  const [novoValor, setNovoValor] = useState('');
  const [formError, setFormError] = useState('');

  const [isPending, startTransition] = useTransition();

  // Filtragem de Clientes
  const clientesFiltrados = useMemo(() => {
    return clientes.filter((c) => {
      const matchSearch =
        c.nome.toLowerCase().includes(search.toLowerCase()) ||
        c.telefone.includes(search.replace(/\D/g, ''));
      const matchEtapa = selectedEtapaFilter === 'todos' || c.etapa_kanban === selectedEtapaFilter;
      return matchSearch && matchEtapa;
    });
  }, [clientes, search, selectedEtapaFilter]);

  // Agrupamento para Kanban
  const colunasKanban = useMemo(() => {
    const map: Record<string, ClienteCRM[]> = {
      lead: [],
      agendado: [],
      atendido: [],
      no_show: [],
      fidelizado: [],
    };
    clientesFiltrados.forEach((c) => {
      const etapa = map[c.etapa_kanban] ? c.etapa_kanban : 'lead';
      map[etapa].push(c);
    });
    return map;
  }, [clientesFiltrados]);

  // Métricas Dinâmicas
  const totalLTV = useMemo(() => {
    return clientes.reduce((acc, c) => acc + (c.total_gasto || 0), 0);
  }, [clientes]);

  // Handlers de Mudança de Etapa
  const handleMudarEtapa = (clienteId: string, novaEtapaId: string) => {
    setClientes((prev) =>
      prev.map((c) => (c.id === clienteId ? { ...c, etapa_kanban: novaEtapaId } : c))
    );

    if (activeCliente && activeCliente.id === clienteId) {
      setActiveCliente((prev) => (prev ? { ...prev, etapa_kanban: novaEtapaId } : null));
    }

    startTransition(async () => {
      const res = await updateClienteEtapa(clienteId, novaEtapaId);
      if (!res.success) {
        console.error('Erro ao atualizar etapa:', res.error);
      }
    });
  };

  // Drag & Drop no Desktop
  const handleDragStart = (e: React.DragEvent, clienteId: string) => {
    e.dataTransfer.setData('text/plain', clienteId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetEtapa: string) => {
    e.preventDefault();
    const clienteId = e.dataTransfer.getData('text/plain');
    if (clienteId) {
      handleMudarEtapa(clienteId, targetEtapa);
    }
  };

  // Abrir Drawer de Detalhes
  const handleAbrirDrawer = async (c: ClienteCRM) => {
    setActiveCliente(c);
    setDrawerNotas(c.observacoes || '');
    setDrawerTags(c.tags || []);
    setIsRecorderOpen(false);
    setManualMessageInput('');
    setHandoffFeedback(null);
    setNewMetaKey('');
    setNewMetaVal('');

    const rawMeta =
      c.custom_metadata && typeof c.custom_metadata === 'object'
        ? c.custom_metadata
        : {};
    const pairs = Object.entries(rawMeta)
      .filter(([k]) => !SYSTEM_METADATA_KEYS.has(k))
      .map(([k, v]) => ({
        key: k,
        value: typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v ?? ''),
      }));
    setDrawerMetadata(pairs);

    // Carregar histórico de notas de voz
    setLoadingNotas(true);
    try {
      const notas = await getClienteHistoricoNotas(c.id);
      setHistoricoNotas(notas);
    } catch (err) {
      console.error('Erro ao buscar histórico de notas:', err);
      setHistoricoNotas([]);
    } finally {
      setLoadingNotas(false);
    }
  };

  // Helper de feedback visual (Toast inline Nord Dark)
  const toast = {
    error: (msg: string) => {
      setHandoffFeedback({ tipo: 'erro', texto: msg });
      setTimeout(() => setHandoffFeedback(null), 5000);
    },
    success: (msg: string) => {
      setHandoffFeedback({ tipo: 'sucesso', texto: msg });
      setTimeout(() => setHandoffFeedback(null), 5000);
    },
  };

  // Verifica se a IA está pausada para o cliente especificado
  const isAiPausedForCliente = (c: ClienteCRM | null) => {
    const rawPause =
      c?.custom_metadata && 'ai_paused_until' in c.custom_metadata
        ? c.custom_metadata.ai_paused_until
        : c?.ai_paused_until;
    if (!rawPause) return false;
    const dt = new Date(rawPause);
    return !isNaN(dt.getTime()) && dt.getTime() > Date.now();
  };

  // Alternar Assumir Atendimento / Pausar IA (ou Reativar IA) via Route Handler REST (/api/clientes/toggle-ai)
  const handleToggleAiPause = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!activeCliente?.id) return;

    setIsTogglingAi(true);
    try {
      const res = await fetch('/api/clientes/toggle-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clienteId: activeCliente.id }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        toast.error(data.error || 'Erro ao alterar status da IA');
        return;
      }

      // Atualiza exclusivamente o estado local no React
      setActiveCliente((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          ai_paused_until: data.ai_paused_until,
          custom_metadata: {
            ...(prev.custom_metadata || {}),
            ai_paused_until: data.ai_paused_until,
          },
        };
      });

      // Atualiza também na lista geral de clientes em memória
      setClientes((prevList) =>
        prevList.map((c) =>
          c.id === activeCliente.id
            ? {
                ...c,
                ai_paused_until: data.ai_paused_until,
                custom_metadata: {
                  ...(c.custom_metadata || {}),
                  ai_paused_until: data.ai_paused_until,
                },
              }
            : c
        )
      );

      toast.success(
        data.ai_paused_until
          ? 'Atendimento assumido (IA pausada por 24h)'
          : 'Atendimento da IA reativado'
      );
    } catch (err: any) {
      toast.error('Falha na comunicação com o servidor');
    } finally {
      setIsTogglingAi(false);
    }
  };

  // Enviar mensagem manual pela interface (pausando automaticamente a IA por 24h)
  const handleEnviarMensagemManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCliente || !manualMessageInput.trim() || isPendingHandoff) return;

    const texto = manualMessageInput.trim();
    setHandoffFeedback(null);
    setIsPendingHandoff(true);

    try {
      const res = await sendManualInboxMessageAction({
        clienteId: activeCliente.id,
        telefone: activeCliente.telefone,
        nomeCliente: activeCliente.nome,
        mensagem: texto,
      });

      if (res.success) {
        const nextPausedUntil = res.pausedUntil || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
        setManualMessageInput('');
        setActiveCliente((prev) =>
          prev
            ? {
                ...prev,
                ai_paused_until: nextPausedUntil,
                custom_metadata: {
                  ...(prev.custom_metadata || {}),
                  ai_paused_until: nextPausedUntil,
                },
              }
            : null
        );
        setClientes((prev) =>
          prev.map((item) =>
            item.id === activeCliente.id
              ? {
                  ...item,
                  ai_paused_until: nextPausedUntil,
                  custom_metadata: {
                    ...(item.custom_metadata || {}),
                    ai_paused_until: nextPausedUntil,
                  },
                }
              : item
          )
        );
        setHandoffFeedback({
          tipo: 'sucesso',
          texto: res.message || 'Mensagem enviada! IA pausada por 24h.',
        });
      } else {
        setHandoffFeedback({
          tipo: 'erro',
          texto: res.error || 'Erro ao enviar mensagem.',
        });
      }
      setTimeout(() => setHandoffFeedback(null), 5000);
    } finally {
      setIsPendingHandoff(false);
    }
  };

  // Callback ao salvar nota no VoiceNoteRecorder
  const handleNoteSaved = async () => {
    if (!activeCliente) return;
    try {
      const notas = await getClienteHistoricoNotas(activeCliente.id);
      setHistoricoNotas(notas);
      setIsRecorderOpen(false);
    } catch (err) {
      console.error('Erro ao atualizar histórico após salvar nota:', err);
    }
  };

  // Excluir nota de voz do histórico
  const handleDeleteNota = async (notaId: string) => {
    if (!window.confirm('Deseja realmente remover esta anotação do histórico?')) return;
    setHistoricoNotas((prev) => prev.filter((n) => n.id !== notaId));
    try {
      await deleteClienteHistoricoNota(notaId);
    } catch (err) {
      console.error('Erro ao deletar nota:', err);
    }
  };

  // Salvar Notas, Tags & Custom Metadata do Drawer
  const handleSalvarNotas = () => {
    if (!activeCliente) return;

    const clienteId = activeCliente.id;
    const notas = drawerNotas;
    const tags = drawerTags;

    const customMetaRecord: Record<string, any> = {};
    drawerMetadata.forEach((item) => {
      const cleanKey = item.key.trim();
      if (cleanKey && !SYSTEM_METADATA_KEYS.has(cleanKey)) {
        customMetaRecord[cleanKey] = item.value;
      }
    });

    const existingSysMeta: Record<string, any> = {};
    if (activeCliente.custom_metadata && typeof activeCliente.custom_metadata === 'object') {
      SYSTEM_METADATA_KEYS.forEach((sysKey) => {
        if (activeCliente.custom_metadata?.[sysKey] !== undefined) {
          existingSysMeta[sysKey] = activeCliente.custom_metadata[sysKey];
        }
      });
    }

    const mergedMeta = {
      ...customMetaRecord,
      ...existingSysMeta,
    };

    setClientes((prev) =>
      prev.map((c) =>
        c.id === clienteId
          ? { ...c, observacoes: notas, tags, custom_metadata: mergedMeta }
          : c
      )
    );
    setActiveCliente((prev) =>
      prev ? { ...prev, observacoes: notas, tags, custom_metadata: mergedMeta } : null
    );

    startTransition(async () => {
      await updateClienteNotas(clienteId, notas, tags, customMetaRecord);
    });
  };

  // Manipulação de Custom Metadata (Chave / Valor)
  const handleAddMetadataPair = (keyInput?: string) => {
    const cleanKey = (keyInput ?? newMetaKey).trim();
    if (!cleanKey || SYSTEM_METADATA_KEYS.has(cleanKey)) return;

    const existsIdx = drawerMetadata.findIndex(
      (m) => m.key.toLowerCase() === cleanKey.toLowerCase()
    );

    if (existsIdx >= 0) {
      if (newMetaVal.trim()) {
        setDrawerMetadata((prev) =>
          prev.map((item, idx) =>
            idx === existsIdx ? { ...item, value: newMetaVal.trim() } : item
          )
        );
      }
    } else {
      setDrawerMetadata((prev) => [
        ...prev,
        { key: cleanKey, value: newMetaVal.trim() },
      ]);
    }

    if (!keyInput) {
      setNewMetaKey('');
      setNewMetaVal('');
    }
  };

  const handleUpdateMetadataValue = (idx: number, val: string) => {
    setDrawerMetadata((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, value: val } : item))
    );
  };

  const handleRemoveMetadataPair = (idx: number) => {
    setDrawerMetadata((prev) => prev.filter((_, i) => i !== idx));
  };

  // Adicionar Tag
  const handleAddTag = (tag: string) => {
    const cleanTag = tag.trim();
    if (cleanTag && !drawerTags.includes(cleanTag)) {
      setDrawerTags([...drawerTags, cleanTag]);
    }
    setNewTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setDrawerTags(drawerTags.filter((t) => t !== tagToRemove));
  };

  // Submeter Novo Cliente
  const handleSubmitNovoCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanTelefone = novoTelefone.replace(/\D/g, '');
    if (!novoNome.trim() || novoNome.trim().length < 2) {
      setFormError('Nome deve ter pelo menos 2 caracteres.');
      return;
    }
    if (cleanTelefone.length < 10) {
      setFormError('Informe o telefone com DDD (apenas números).');
      return;
    }

    const valorAdicional = parseFloat(novoValor.replace(',', '.')) || 0;

    startTransition(async () => {
      const res = await upsertCliente({
        nome: novoNome.trim(),
        telefone: cleanTelefone,
        etapa_kanban: novaEtapa,
        valor_adicional: valorAdicional,
      });

      if (res.success) {
        const nowIso = new Date().toISOString();
        setClientes((prev) => [
          {
            id: `temp-${Date.now()}`,
            lojista_id: lojista.id,
            nome: novoNome.trim(),
            telefone: cleanTelefone,
            etapa_kanban: novaEtapa,
            total_gasto: valorAdicional,
            total_agendamentos: valorAdicional > 0 ? 1 : 0,
            observacoes: '',
            tags: [],
            custom_metadata: {},
            created_at: nowIso,
            updated_at: nowIso,
          },
          ...prev,
        ]);
        setIsModalOpen(false);
        setNovoNome('');
        setNovoTelefone('');
        setNovoValor('');
        setNovaEtapa('lead');
      } else {
        setFormError(res.error || 'Erro ao cadastrar cliente.');
      }
    });
  };

  // Formatação de Dinheiro
  const formatMoney = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  return (
    <div className="min-h-screen bg-[#242933] text-[#ECEFF4] font-sans pb-16 overflow-x-hidden">
      {/* 1. Top Header com Métricas de LTV & Controles */}
      <div className="border-b border-[#4C566A]/30 bg-[#2E3440] px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">👥</span>
              <h1 className="text-xl sm:text-2xl font-black text-[#ECEFF4] tracking-tight">
                Gestão de {dict.clientePlural} & CRM
              </h1>
            </div>
            <p className="text-xs text-[#D8DEE9]/60 mt-1">
              Kanban de relacionamento, {dict.agendamentoPlural.toLowerCase()} com {dict.profissionalPlural.toLowerCase()} e métricas de LTV para {lojista.nome_estabelecimento}.
            </p>
          </div>

          {/* Cards de Métricas Rápidas */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-[#4C566A]/40 bg-[#3B4252]/60 px-3.5 py-2">
              <span className="text-[10px] text-[#D8DEE9]/60 uppercase tracking-wider block font-bold">
                Total de {dict.clientePlural}
              </span>
              <span className="text-base sm:text-lg font-black text-[#ECEFF4]">
                {clientes.length}
              </span>
            </div>

            <div className="rounded-xl border border-[#88C0D0]/30 bg-[#88C0D0]/10 px-3.5 py-2">
              <span className="text-[10px] text-[#88C0D0] uppercase tracking-wider block font-bold">
                LTV Total (Receita)
              </span>
              <span className="text-base sm:text-lg font-black text-[#88C0D0]">
                {formatMoney(totalLTV)}
              </span>
            </div>

            <div className="rounded-xl border border-[#A3BE8C]/30 bg-[#A3BE8C]/10 px-3.5 py-2">
              <span className="text-[10px] text-[#A3BE8C] uppercase tracking-wider block font-bold">
                Recorrentes
              </span>
              <span className="text-base sm:text-lg font-black text-[#A3BE8C]">
                {clientes.filter((c) => c.total_agendamentos >= 2).length}
              </span>
            </div>
          </div>
        </div>

        {/* Barra de Ações: Busca, Alternador de Visão e Botão Novo */}
        <div className="max-w-7xl mx-auto pt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex flex-1 items-center gap-2 max-w-md">
            <div className="relative w-full">
              <input
                type="text"
                placeholder={`Buscar ${dict.clienteSingular.toLowerCase()} por nome ou WhatsApp...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-[#4C566A]/40 bg-[#3B4252] px-3.5 py-2 text-xs sm:text-sm text-[#ECEFF4] placeholder-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#D8DEE9]/60 hover:text-white"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 justify-between sm:justify-end">
            {/* Alternador de Visão: Kanban vs Lista */}
            <div className="inline-flex rounded-xl bg-[#3B4252] p-1 border border-[#4C566A]/40 shadow-inner">
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                  viewMode === 'kanban'
                    ? 'bg-[#2E3440] text-[#88C0D0] shadow-sm'
                    : 'text-[#D8DEE9]/60 hover:text-[#ECEFF4]'
                }`}
              >
                <span>📊</span>
                <span>Kanban</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('lista')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                  viewMode === 'lista'
                    ? 'bg-[#2E3440] text-[#88C0D0] shadow-sm'
                    : 'text-[#D8DEE9]/60 hover:text-[#ECEFF4]'
                }`}
              >
                <span>📋</span>
                <span>Lista</span>
              </button>
            </div>

            {/* Botão Novo Cliente */}
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#88C0D0] px-4 py-2 text-xs sm:text-sm font-black text-[#242933] shadow-md shadow-[#88C0D0]/20 hover:bg-[#88C0D0]/90 transition"
            >
              <span>+</span>
              <span>Novo {dict.clienteSingular}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Área de Conteúdo Principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {viewMode === 'kanban' ? (
          /* ==================================================== */
          /* MODO KANBAN (5 COLUNAS RESPONSIVAS)                  */
          /* ==================================================== */
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-start overflow-x-auto pb-6">
            {etapasConfig.map((etapa) => {
              const itensColuna = colunasKanban[etapa.id] || [];

              return (
                <div
                  key={etapa.id}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, etapa.id)}
                  className="rounded-2xl border border-[#4C566A]/40 bg-[#2E3440] p-3 shadow-lg flex flex-col min-h-[460px] transition-colors"
                >
                  {/* Cabeçalho da Coluna */}
                  <div className="flex items-center justify-between pb-3 border-b border-[#4C566A]/30 mb-3">
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${etapa.dot}`} />
                      <h3 className="text-xs font-black uppercase tracking-wider text-[#ECEFF4]">
                        {etapa.label}
                      </h3>
                    </div>
                    <span className="rounded-full bg-[#3B4252] px-2 py-0.5 text-[11px] font-mono font-bold text-[#D8DEE9]">
                      {itensColuna.length}
                    </span>
                  </div>

                  {/* Cards da Coluna */}
                  <div className="space-y-3 flex-1 overflow-y-auto max-h-[680px] pr-1">
                    {itensColuna.length === 0 ? (
                      <div className="h-32 flex items-center justify-center rounded-xl border border-dashed border-[#4C566A]/30 text-center p-3">
                        <span className="text-[11px] text-[#D8DEE9]/40 italic">
                          Arraste {dict.clientePlural.toLowerCase()} para esta etapa
                        </span>
                      </div>
                    ) : (
                      itensColuna.map((cliente) => {
                        const isVip = cliente.total_gasto >= 500;
                        const isRecorrente = cliente.total_agendamentos >= 3;
                        const zapUrl = `https://wa.me/55${cliente.telefone}?text=${encodeURIComponent(
                          `Olá, ${cliente.nome}! Tudo bem? Falamos do(a) ${lojista.nome_estabelecimento}.`
                        )}`;

                        return (
                          <div
                            key={cliente.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, cliente.id)}
                            className="group relative rounded-xl border border-[#4C566A]/40 bg-[#242933] p-3.5 shadow-md hover:border-[#88C0D0]/60 transition-all cursor-grab active:cursor-grabbing space-y-2.5"
                          >
                            {/* Nome e Badges */}
                            <div className="flex items-start justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => handleAbrirDrawer(cliente)}
                                className="text-left font-bold text-xs sm:text-sm text-[#ECEFF4] hover:text-[#88C0D0] transition line-clamp-1"
                              >
                                {cliente.nome}
                              </button>

                              {/* Badges Automáticos */}
                              <div className="flex items-center gap-1 shrink-0">
                                {isVip && (
                                  <span className="rounded bg-[#88C0D0]/20 text-[#88C0D0] px-1.5 py-0.5 text-[9px] font-black border border-[#88C0D0]/40">
                                    VIP
                                  </span>
                                )}
                                {isRecorrente && (
                                  <span className="rounded bg-[#A3BE8C]/20 text-[#A3BE8C] px-1.5 py-0.5 text-[9px] font-black border border-[#A3BE8C]/40">
                                    Recorrente
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Tags do Cliente */}
                            {cliente.tags && cliente.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {cliente.tags.slice(0, 3).map((tag, tIdx) => (
                                  <span
                                    key={tIdx}
                                    className="rounded bg-[#3B4252] text-[#D8DEE9] px-1.5 py-0.5 text-[9px] font-mono"
                                  >
                                    #{tag}
                                  </span>
                                ))}
                                {cliente.tags.length > 3 && (
                                  <span className="text-[9px] text-[#D8DEE9]/50">
                                    +{cliente.tags.length - 3}
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Métricas: LTV & Agendamentos */}
                            <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#4C566A]/20 text-[#D8DEE9]/70">
                              <span>
                                {cliente.total_agendamentos} {cliente.total_agendamentos === 1 ? dict.visitaSingular : dict.visitaPlural}
                              </span>
                              <span className="font-mono font-bold text-[#88C0D0]">
                                {formatMoney(cliente.total_gasto)}
                              </span>
                            </div>

                            {/* Rodapé do Card: WhatsApp, Pets & Seletor de Etapa Rápido */}
                            <div className="pt-2 flex items-center justify-between gap-2 border-t border-[#4C566A]/20">
                              <div className="flex items-center gap-2.5">
                                <a
                                  href={zapUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#A3BE8C] hover:text-[#A3BE8C]/80 transition"
                                >
                                  <span>💬</span>
                                  <span>WhatsApp</span>
                                </a>

                                {dict.features.hasPets && (
                                  <button
                                    type="button"
                                    onClick={() => setPetModalCliente(cliente)}
                                    className="inline-flex items-center gap-1 rounded-md bg-[#88C0D0]/15 border border-[#88C0D0]/40 px-2 py-0.5 text-[10px] font-bold text-[#88C0D0] hover:bg-[#88C0D0] hover:text-[#2E3440] transition"
                                  >
                                    <PawPrint className="w-3 h-3" />
                                    <span>Pets</span>
                                  </button>
                                )}

                                {dict.features.hasOdontograma && (
                                  <button
                                    type="button"
                                    onClick={() => setOdontogramaModalCliente(cliente)}
                                    className="inline-flex items-center gap-1 rounded-md bg-[#88C0D0]/15 border border-[#88C0D0]/40 px-2 py-0.5 text-[10px] font-bold text-[#88C0D0] hover:bg-[#88C0D0] hover:text-[#2E3440] transition"
                                  >
                                    <Stethoscope className="w-3 h-3" />
                                    <span>Odontograma</span>
                                  </button>
                                )}

                                {dict.features.hasMapaEstetico && (
                                  <button
                                    type="button"
                                    onClick={() => setMapaEsteticoModalCliente(cliente)}
                                    className="inline-flex items-center gap-1 rounded-md bg-[#B48EAD]/15 border border-[#B48EAD]/40 px-2 py-0.5 text-[10px] font-bold text-[#B48EAD] hover:bg-[#B48EAD] hover:text-[#2E3440] transition"
                                  >
                                    <Sparkles className="w-3 h-3" />
                                    <span>Mapa Estético</span>
                                  </button>
                                )}

                                {dict.features.hasProntuarioPsico && (
                                  <button
                                    type="button"
                                    onClick={() => setProntuarioPsicoModalCliente(cliente)}
                                    className="inline-flex items-center gap-1 rounded-md bg-[#B48EAD]/15 border border-[#B48EAD]/40 px-2 py-0.5 text-[10px] font-bold text-[#B48EAD] hover:bg-[#B48EAD] hover:text-[#2E3440] transition"
                                  >
                                    <Brain className="w-3 h-3" />
                                    <span>Prontuário</span>
                                  </button>
                                )}

                                {dict.features.hasFichaPodologica && (
                                  <button
                                    type="button"
                                    onClick={() => setFichaPodologicaModalCliente(cliente)}
                                    className="inline-flex items-center gap-1 rounded-md bg-[#88C0D0]/15 border border-[#88C0D0]/40 px-2 py-0.5 text-[10px] font-bold text-[#88C0D0] hover:bg-[#88C0D0] hover:text-[#2E3440] transition"
                                  >
                                    <Footprints className="w-3 h-3" />
                                    <span>Podologia</span>
                                  </button>
                                )}
                              </div>

                              {/* Menu Rápido de 1 Clique */}
                              <select
                                value={cliente.etapa_kanban}
                                onChange={(e) => handleMudarEtapa(cliente.id, e.target.value)}
                                className="rounded bg-[#3B4252] border border-[#4C566A]/40 px-1.5 py-0.5 text-[10px] text-[#D8DEE9] focus:outline-none"
                              >
                                {etapasConfig.map((et) => (
                                  <option key={et.id} value={et.id}>
                                    &rarr; {et.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ==================================================== */
          /* MODO LISTA INTELIGENTE (MOBILE & COMPACTO)           */
          /* ==================================================== */
          <div className="space-y-4">
            {/* Filtro Rápido por Etapa em Pílula */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              <button
                type="button"
                onClick={() => setSelectedEtapaFilter('todos')}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  selectedEtapaFilter === 'todos'
                    ? 'bg-[#88C0D0] text-[#242933]'
                    : 'bg-[#2E3440] text-[#D8DEE9]/70 hover:text-white border border-[#4C566A]/40'
                }`}
              >
                Todos ({clientes.length})
              </button>
              {etapasConfig.map((et) => (
                <button
                  key={et.id}
                  type="button"
                  onClick={() => setSelectedEtapaFilter(et.id)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    selectedEtapaFilter === et.id
                      ? 'bg-[#88C0D0] text-[#242933]'
                      : 'bg-[#2E3440] text-[#D8DEE9]/70 hover:text-white border border-[#4C566A]/40'
                  }`}
                >
                  {et.label} ({(colunasKanban[et.id] || []).length})
                </button>
              ))}
            </div>

            {/* Tabela de Clientes */}
            <div className="rounded-2xl border border-[#4C566A]/40 bg-[#2E3440] overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#242933] border-b border-[#4C566A]/30 text-[11px] font-bold text-[#D8DEE9]/60 uppercase tracking-wider">
                    <tr>
                      <th className="py-3.5 px-4">{dict.clienteSingular}</th>
                      <th className="py-3.5 px-4">WhatsApp</th>
                      <th className="py-3.5 px-4">Etapa</th>
                      <th className="py-3.5 px-4">{dict.agendamentoPlural}</th>
                      <th className="py-3.5 px-4">LTV (Gasto)</th>
                      <th className="py-3.5 px-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#4C566A]/20">
                    {clientesFiltrados.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-xs text-[#D8DEE9]/40 italic">
                          Nenhum {dict.clienteSingular.toLowerCase()} encontrado com os filtros atuais.
                        </td>
                      </tr>
                    ) : (
                      clientesFiltrados.map((cliente) => {
                        const zapUrl = `https://wa.me/55${cliente.telefone}?text=${encodeURIComponent(
                          `Olá, ${cliente.nome}! Tudo bem?`
                        )}`;

                        return (
                          <tr key={cliente.id} className="hover:bg-[#3B4252]/30 transition">
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-[#ECEFF4] hover:text-[#88C0D0] cursor-pointer" onClick={() => handleAbrirDrawer(cliente)}>
                                  {cliente.nome}
                                </span>
                                {cliente.total_gasto >= 500 && (
                                  <span className="rounded bg-[#88C0D0]/20 text-[#88C0D0] px-1.5 py-0.2 text-[9px] font-black border border-[#88C0D0]/30">
                                    VIP
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-xs text-[#D8DEE9]/80">
                              {cliente.telefone}
                            </td>
                            <td className="py-3.5 px-4">
                              <select
                                value={cliente.etapa_kanban}
                                onChange={(e) => handleMudarEtapa(cliente.id, e.target.value)}
                                className="rounded-lg bg-[#3B4252] border border-[#4C566A]/40 px-2 py-1 text-xs text-[#ECEFF4] focus:outline-none"
                              >
                                {etapasConfig.map((et) => (
                                  <option key={et.id} value={et.id}>
                                    {et.label}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3.5 px-4 font-mono">
                              {cliente.total_agendamentos}
                            </td>
                            <td className="py-3.5 px-4 font-mono font-bold text-[#88C0D0]">
                              {formatMoney(cliente.total_gasto)}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="inline-flex items-center gap-2">
                                {dict.features.hasPets && (
                                  <button
                                    type="button"
                                    onClick={() => setPetModalCliente(cliente)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#88C0D0]/15 border border-[#88C0D0]/40 px-2.5 py-1 text-xs font-bold text-[#88C0D0] hover:bg-[#88C0D0] hover:text-[#2E3440] transition"
                                  >
                                    <PawPrint className="w-3.5 h-3.5" />
                                    <span>Pets</span>
                                  </button>
                                )}
                                {dict.features.hasOdontograma && (
                                  <button
                                    type="button"
                                    onClick={() => setOdontogramaModalCliente(cliente)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#88C0D0]/15 border border-[#88C0D0]/40 px-2.5 py-1 text-xs font-bold text-[#88C0D0] hover:bg-[#88C0D0] hover:text-[#2E3440] transition"
                                  >
                                    <Stethoscope className="w-3.5 h-3.5" />
                                    <span>Odontograma</span>
                                  </button>
                                )}
                                {dict.features.hasMapaEstetico && (
                                  <button
                                    type="button"
                                    onClick={() => setMapaEsteticoModalCliente(cliente)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#B48EAD]/15 border border-[#B48EAD]/40 px-2.5 py-1 text-xs font-bold text-[#B48EAD] hover:bg-[#B48EAD] hover:text-[#2E3440] transition"
                                  >
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>Mapa Estético</span>
                                  </button>
                                )}
                                {dict.features.hasProntuarioPsico && (
                                  <button
                                    type="button"
                                    onClick={() => setProntuarioPsicoModalCliente(cliente)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#B48EAD]/15 border border-[#B48EAD]/40 px-2.5 py-1 text-xs font-bold text-[#B48EAD] hover:bg-[#B48EAD] hover:text-[#2E3440] transition"
                                  >
                                    <Brain className="w-3.5 h-3.5" />
                                    <span>Prontuário</span>
                                  </button>
                                )}
                                {dict.features.hasFichaPodologica && (
                                  <button
                                    type="button"
                                    onClick={() => setFichaPodologicaModalCliente(cliente)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#88C0D0]/15 border border-[#88C0D0]/40 px-2.5 py-1 text-xs font-bold text-[#88C0D0] hover:bg-[#88C0D0] hover:text-[#2E3440] transition"
                                  >
                                    <Footprints className="w-3.5 h-3.5" />
                                    <span>Podologia</span>
                                  </button>
                                )}
                                <a
                                  href={zapUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded-lg bg-[#A3BE8C]/20 border border-[#A3BE8C]/40 px-2.5 py-1 text-xs font-bold text-[#A3BE8C] hover:bg-[#A3BE8C] hover:text-[#242933] transition"
                                >
                                  WhatsApp
                                </a>
                                <button
                                  type="button"
                                  onClick={() => handleAbrirDrawer(cliente)}
                                  className="rounded-lg bg-[#3B4252] px-2.5 py-1 text-xs font-semibold text-[#ECEFF4] hover:bg-[#4C566A] transition"
                                >
                                  Ver Ficha
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ==================================================== */}
      {/* 3. DRAWER LATERAL DE DETALHES DO CLIENTE             */}
      {/* ==================================================== */}
      {activeCliente && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs transition-opacity">
          <div className="w-full max-w-md h-full bg-[#2E3440] border-l border-[#4C566A]/50 p-6 shadow-2xl flex flex-col justify-between overflow-y-auto">
            {/* Topo do Drawer */}
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#4C566A]/30">
                <div className="flex items-center gap-2.5">
                  <div className="h-10 w-10 rounded-full bg-[#88C0D0] text-[#242933] flex items-center justify-center font-black text-sm">
                    {activeCliente.nome.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-[#ECEFF4]">{activeCliente.nome}</h3>
                    <p className="text-xs font-mono text-[#D8DEE9]/60">{activeCliente.telefone}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveCliente(null)}
                  className="rounded-lg p-1.5 text-[#D8DEE9]/60 hover:text-white hover:bg-[#3B4252] transition"
                >
                  ✕
                </button>
              </div>

              {/* Botão Direto WhatsApp */}
              <a
                href={`https://wa.me/55${activeCliente.telefone}?text=${encodeURIComponent(
                  `Olá, ${activeCliente.nome}! Como posso ajudar?`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#A3BE8C] py-2.5 text-xs font-bold text-[#242933] hover:bg-[#A3BE8C]/90 shadow-sm transition"
              >
                <span>💬 Abrir Conversa no WhatsApp</span>
              </a>

              {/* Controle de Handoff Humano & Envio Direto pelo Inbox */}
              <div className="rounded-xl border border-[#4C566A]/40 bg-[#242933] p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#88C0D0] block">
                      Controle do Agente IA (Inbox)
                    </span>
                    <span className="text-[11px] text-[#D8DEE9]/70">
                      {isAiPausedForCliente(activeCliente)
                        ? `⏸️ IA Pausada (Atendimento Humano até ${new Date(
                            (activeCliente.custom_metadata?.ai_paused_until ||
                              activeCliente.ai_paused_until)!
                          ).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })})`
                        : '🤖 IA Ativa respondendo este contato'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleAiPause}
                    disabled={isTogglingAi || isPendingHandoff}
                    className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition border ${
                      isAiPausedForCliente(activeCliente)
                        ? 'bg-[#A3BE8C]/20 text-[#A3BE8C] border-[#A3BE8C]/40 hover:bg-[#A3BE8C]/30'
                        : 'bg-[#EBCB8B]/20 text-[#EBCB8B] border-[#EBCB8B]/40 hover:bg-[#EBCB8B]/30'
                    }`}
                  >
                    {isTogglingAi
                      ? '⏳ Aguarde...'
                      : isAiPausedForCliente(activeCliente)
                        ? '▶️ Reativar IA'
                        : '⏸️ Assumir / Pausar IA'}
                  </button>
                </div>

                {/* Envio de Mensagem Manual pelo Inbox (Pausa IA automaticamente por 24h) */}
                <form onSubmit={handleEnviarMensagemManual} className="space-y-2 pt-2 border-t border-[#4C566A]/30">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#D8DEE9]/60 block">
                    Resposta Manual Rápida (Pausa IA por 24h automaticamente)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={manualMessageInput}
                      onChange={(e) => setManualMessageInput(e.target.value)}
                      placeholder="Escreva para responder ao cliente..."
                      className="flex-1 rounded-lg border border-[#4C566A]/40 bg-[#2E3440] px-3 py-1.5 text-xs text-[#ECEFF4] placeholder-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isPendingHandoff || !manualMessageInput.trim()}
                      className="rounded-lg bg-[#88C0D0] px-3 py-1.5 text-xs font-bold text-[#242933] hover:bg-[#88C0D0]/90 disabled:opacity-50 transition"
                    >
                      Enviar
                    </button>
                  </div>
                </form>

                {handoffFeedback && (
                  <div
                    className={`rounded-lg p-2 text-[11px] font-semibold border ${
                      handoffFeedback.tipo === 'sucesso'
                        ? 'bg-[#A3BE8C]/15 text-[#A3BE8C] border-[#A3BE8C]/30'
                        : 'bg-[#BF616A]/15 text-[#BF616A] border-[#BF616A]/30'
                    }`}
                  >
                    {handoffFeedback.texto}
                  </div>
                )}
              </div>

              {/* Métricas de Fidelidade */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="rounded-xl border border-[#4C566A]/30 bg-[#242933] p-3 text-center">
                  <span className="text-[10px] text-[#D8DEE9]/60 uppercase tracking-wider block">
                    LTV Acumulado
                  </span>
                  <span className="text-base font-black text-[#88C0D0] font-mono">
                    {formatMoney(activeCliente.total_gasto)}
                  </span>
                </div>

                <div className="rounded-xl border border-[#4C566A]/30 bg-[#242933] p-3 text-center">
                  <span className="text-[10px] text-[#D8DEE9]/60 uppercase tracking-wider block">
                    {dict.agendamentoPlural}
                  </span>
                  <span className="text-base font-black text-[#ECEFF4] font-mono">
                    {activeCliente.total_agendamentos} {activeCliente.total_agendamentos === 1 ? dict.visitaSingular : dict.visitaPlural}
                  </span>
                </div>
              </div>

              {/* Etapa Atual no Funil */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#D8DEE9]/70">
                  Etapa no Funil / Kanban
                </label>
                <select
                  value={activeCliente.etapa_kanban}
                  onChange={(e) => handleMudarEtapa(activeCliente.id, e.target.value)}
                  className="w-full rounded-xl border border-[#4C566A]/40 bg-[#3B4252] p-2.5 text-xs text-[#ECEFF4] font-semibold focus:outline-none"
                >
                  {etapasConfig.map((et) => (
                    <option key={et.id} value={et.id}>
                      {et.label}
                    </option>
                  ))}
                </select>
              </div>

              {dict.features.hasPets && (
                <button
                  type="button"
                  onClick={() => setPetModalCliente(activeCliente)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#88C0D0]/50 bg-[#88C0D0]/15 px-3 py-2.5 text-xs font-bold text-[#88C0D0] hover:bg-[#88C0D0] hover:text-[#2E3440] transition"
                >
                  <PawPrint className="w-4 h-4" />
                  <span>Gerenciar Pets deste Tutor</span>
                </button>
              )}

              {dict.features.hasOdontograma && (
                <div className="space-y-2.5">
                  {odontoResumoDrawer && (
                    <div
                      className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                        odontoResumoDrawer.alertaCritico
                          ? 'border-[#BF616A]/70 bg-[#BF616A]/15'
                          : 'border-[#4C566A]/50 bg-[#242933]'
                      }`}
                    >
                      {odontoResumoDrawer.alertaCritico && (
                        <div className="flex items-start gap-2 text-[#BF616A] font-bold">
                          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                          <div>
                            <span className="block">Alerta Clínico Crítico Ativo</span>
                            {odontoResumoDrawer.alergias && (
                              <span className="text-[11px] font-normal text-[#EBCB8B] block mt-0.5">
                                Alergias: {odontoResumoDrawer.alergias}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                      {odontoResumoDrawer.retornoPrevisto && (
                        <div className="flex items-center gap-2 text-[#88C0D0] text-[11px] font-semibold">
                          <Calendar className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Retorno previsto:{' '}
                            <strong className="font-mono text-[#ECEFF4]">
                              {odontoResumoDrawer.retornoPrevisto.split('-').reverse().join('/')}
                            </strong>
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setOdontogramaModalCliente(activeCliente)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#A3BE8C] hover:bg-[#A3BE8C]/90 px-3 py-2.5 text-xs font-bold text-[#242933] transition"
                  >
                    <Stethoscope className="w-4 h-4" />
                    <span>Abrir Odontograma ({dict.clienteSingular})</span>
                  </button>
                </div>
              )}

              {dict.features.hasMapaEstetico && (
                <button
                  type="button"
                  onClick={() => setMapaEsteticoModalCliente(activeCliente)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#A3BE8C] hover:bg-[#A3BE8C]/90 px-3 py-2.5 text-xs font-bold text-[#242933] transition"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Abrir Mapa Estético do Paciente</span>
                </button>
              )}

              <PatientAttachmentsSection clienteId={activeCliente.id} />

              {dict.features.hasProntuarioPsico && (
                <button
                  type="button"
                  onClick={() => setProntuarioPsicoModalCliente(activeCliente)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#A3BE8C] hover:bg-[#A3BE8C]/90 px-3 py-2.5 text-xs font-bold text-[#242933] transition"
                >
                  <Brain className="w-4 h-4" />
                  <span>Abrir Prontuário de Sessões</span>
                </button>
              )}

              {dict.features.hasFichaPodologica && (
                <button
                  type="button"
                  onClick={() => setFichaPodologicaModalCliente(activeCliente)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#A3BE8C] hover:bg-[#A3BE8C]/90 px-3 py-2.5 text-xs font-bold text-[#242933] transition"
                >
                  <Footprints className="w-4 h-4" />
                  <span>Abrir Ficha Podológica ({dict.clienteSingular})</span>
                </button>
              )}

              {/* Seletor de Tags do Cliente */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#D8DEE9]/70">
                  Tags & Preferências
                </label>

                {/* Tags Atuais */}
                <div className="flex flex-wrap gap-1.5 min-h-[30px]">
                  {drawerTags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#3B4252] border border-[#4C566A]/50 px-2 py-1 text-xs text-[#ECEFF4]"
                    >
                      <span>#{tag}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="text-[10px] text-[#D8DEE9]/60 hover:text-[#BF616A]"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>

                {/* Input Nova Tag */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Adicionar tag..."
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag(newTagInput);
                      }
                    }}
                    className="flex-1 rounded-xl border border-[#4C566A]/40 bg-[#242933] px-3 py-1.5 text-xs text-[#ECEFF4] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddTag(newTagInput)}
                    className="rounded-xl bg-[#3B4252] px-3 py-1.5 text-xs font-bold text-[#88C0D0] hover:bg-[#4C566A]"
                  >
                    + Tag
                  </button>
                </div>

                {/* Sugestões Rápidas */}
                <div className="flex flex-wrap gap-1 pt-1">
                  {tagsSugeridas.map((sugestao) => (
                    <button
                      key={sugestao}
                      type="button"
                      onClick={() => handleAddTag(sugestao)}
                      className="rounded bg-[#242933] hover:bg-[#3B4252] px-2 py-0.5 text-[10px] text-[#D8DEE9]/60 border border-[#4C566A]/20 transition"
                    >
                      +{sugestao}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Metadata (JSONB) — Dados Contextuais do Cliente / IA */}
              <div className="space-y-2.5 pt-2 border-t border-[#4C566A]/30">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#88C0D0]">
                    🧩 Metadados Contextuais (IA / Nicho)
                  </label>
                  <span className="text-[10px] font-mono text-[#D8DEE9]/50">
                    custom_metadata
                  </span>
                </div>

                {drawerMetadata.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#4C566A]/30 bg-[#242933]/60 p-2.5 text-center text-[11px] text-[#D8DEE9]/50 italic">
                    Nenhum metadado contextual registrado. Adicione campos abaixo ou clique em uma sugestão do nicho.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {drawerMetadata.map((item, idx) => (
                      <div
                        key={`${item.key}-${idx}`}
                        className="flex items-center gap-2 rounded-xl border border-[#4C566A]/40 bg-[#242933] p-2"
                      >
                        <span className="rounded-md bg-[#3B4252] px-2 py-1 text-[10px] font-mono font-bold text-[#88C0D0] shrink-0">
                          {item.key}
                        </span>
                        <input
                          type="text"
                          value={item.value}
                          onChange={(e) => handleUpdateMetadataValue(idx, e.target.value)}
                          placeholder="Valor..."
                          className="flex-1 bg-transparent text-xs text-[#ECEFF4] focus:outline-none border-b border-transparent focus:border-[#88C0D0]"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveMetadataPair(idx)}
                          className="text-xs text-[#D8DEE9]/50 hover:text-[#BF616A] px-1"
                          title="Remover campo"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Adicionar Novo Par Chave / Valor */}
                <div className="grid grid-cols-12 gap-1.5 pt-1">
                  <input
                    type="text"
                    placeholder="Campo (ex: convenio)"
                    value={newMetaKey}
                    onChange={(e) => setNewMetaKey(e.target.value)}
                    className="col-span-5 rounded-xl border border-[#4C566A]/40 bg-[#242933] px-2.5 py-1.5 text-xs font-mono text-[#ECEFF4] focus:outline-none focus:border-[#88C0D0]"
                  />
                  <input
                    type="text"
                    placeholder="Valor (ex: Unimed)"
                    value={newMetaVal}
                    onChange={(e) => setNewMetaVal(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddMetadataPair();
                      }
                    }}
                    className="col-span-5 rounded-xl border border-[#4C566A]/40 bg-[#242933] px-2.5 py-1.5 text-xs text-[#ECEFF4] focus:outline-none focus:border-[#88C0D0]"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddMetadataPair()}
                    className="col-span-2 rounded-xl bg-[#3B4252] text-xs font-bold text-[#88C0D0] hover:bg-[#4C566A] transition"
                  >
                    + Add
                  </button>
                </div>

                {/* Sugestões de Chaves por Nicho */}
                <div className="flex flex-wrap items-center gap-1 pt-0.5">
                  <span className="text-[10px] text-[#D8DEE9]/50 mr-1">Sugestões ({dict.profissionalSingular}):</span>
                  {dict.sugestoesMetadataKeys.map((sugKey) => (
                    <button
                      key={sugKey}
                      type="button"
                      onClick={() => handleAddMetadataPair(sugKey)}
                      className="rounded bg-[#242933] hover:bg-[#3B4252] px-2 py-0.5 text-[10px] font-mono text-[#88C0D0]/80 border border-[#4C566A]/30 transition"
                    >
                      +{sugKey}
                    </button>
                  ))}
                </div>
              </div>

              {/* Anotações Internas de Atendimento */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#D8DEE9]/70">
                  Anotações Rápidas Manuais
                </label>
                <textarea
                  rows={3}
                  value={drawerNotas}
                  onChange={(e) => setDrawerNotas(e.target.value)}
                  placeholder="Ex: Preferências de atendimento, observações rápidas..."
                  className="w-full rounded-xl border border-[#4C566A]/40 bg-[#242933] p-3 text-xs text-[#ECEFF4] placeholder-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
                />
              </div>

              {/* Seção de Voz: VoiceNoteRecorder & Histórico Clínico */}
              <div className="pt-2 border-t border-[#4C566A]/30 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm">🎙️</span>
                    <label className="text-xs font-bold uppercase tracking-wider text-[#88C0D0]">
                      Anotações de Voz com IA & Sigilo
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsRecorderOpen((prev) => !prev)}
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border transition ${
                      isRecorderOpen
                        ? 'border-[#BF616A]/50 bg-[#BF616A]/20 text-[#BF616A]'
                        : 'border-[#88C0D0]/50 bg-[#88C0D0]/10 text-[#88C0D0] hover:bg-[#88C0D0]/20'
                    }`}
                  >
                    {isRecorderOpen ? '✕ Fechar Gravador' : '+ Gravar por Voz'}
                  </button>
                </div>

                {/* Gravador Expansível */}
                {isRecorderOpen && (
                  <div className="p-1 rounded-2xl bg-[#242933] border border-[#4C566A]/40">
                    <VoiceNoteRecorder
                      clienteId={activeCliente.id}
                      lojistaId={lojista.id}
                      onNoteSaved={handleNoteSaved}
                    />
                  </div>
                )}

                {/* Lista do Histórico de Anotações Estruturadas */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#D8DEE9]/60 uppercase tracking-wider">
                      {dict.historicoLabel} ({historicoNotas.length})
                    </span>
                    {loadingNotas && (
                      <span className="text-[10px] text-[#88C0D0] animate-pulse">
                        Carregando notas...
                      </span>
                    )}
                  </div>

                  {historicoNotas.length === 0 && !loadingNotas && (
                    <div className="p-3 rounded-xl border border-[#4C566A]/20 bg-[#242933]/50 text-center text-xs text-[#D8DEE9]/40 italic">
                      Nenhuma anotação de atendimento registrada ainda para este cliente.
                    </div>
                  )}

                  {historicoNotas.length > 0 && (
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {historicoNotas.map((nota) => (
                        <div
                          key={nota.id}
                          className="p-3 rounded-xl border border-[#4C566A]/30 bg-[#242933] hover:border-[#88C0D0]/40 transition text-xs space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                                nota.modo_gravacao === 'gemini'
                                  ? 'bg-[#5E81AC]/20 text-[#88C0D0] border border-[#5E81AC]/30'
                                  : 'bg-[#A3BE8C]/20 text-[#A3BE8C] border border-[#A3BE8C]/30'
                              }`}
                            >
                              {nota.modo_gravacao === 'gemini' ? 'IA Gemini' : 'On-Device (Local)'}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-[#D8DEE9]/40 font-mono">
                                {new Date(nota.created_at).toLocaleDateString('pt-BR', {
                                  day: '2-digit',
                                  month: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleDeleteNota(nota.id)}
                                title="Excluir nota"
                                className="text-[#D8DEE9]/40 hover:text-[#BF616A] text-[11px] transition"
                              >
                                ✕
                              </button>
                            </div>
                          </div>

                          <div>
                            <span className="text-[10px] text-[#88C0D0] uppercase font-bold block">
                              Procedimento
                            </span>
                            <p className="text-[#ECEFF4] font-medium leading-relaxed">
                              {nota.procedimento}
                            </p>
                          </div>

                          {nota.observacoes && (
                            <div className="pt-0.5">
                              <span className="text-[10px] text-[#D8DEE9]/60 uppercase font-bold block">
                                Observações
                              </span>
                              <p className="text-[#D8DEE9]/80 text-[11px] leading-relaxed">
                                {nota.observacoes}
                              </p>
                            </div>
                          )}

                          {nota.proximo_passo && (
                            <div className="pt-0.5 flex items-start gap-1 text-[11px] text-[#EBCB8B]">
                              <span className="font-bold">🎯 Próximo Passo:</span>
                              <span>{nota.proximo_passo}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Rodapé do Drawer */}
            <div className="pt-6 border-t border-[#4C566A]/30 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleSalvarNotas}
                disabled={isPending}
                className="flex-1 rounded-xl bg-[#88C0D0] py-2.5 text-xs font-black text-[#242933] hover:bg-[#88C0D0]/90 transition"
              >
                {isPending ? 'Salvando...' : 'Salvar Anotações'}
              </button>

              <button
                type="button"
                onClick={() => setActiveCliente(null)}
                className="rounded-xl border border-[#4C566A]/40 bg-[#3B4252] px-4 py-2.5 text-xs font-bold text-[#ECEFF4] hover:bg-[#4C566A]"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* 4. MODAL MANUAL: NOVO CLIENTE                        */}
      {/* ==================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#4C566A]/50 bg-[#2E3440] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#4C566A]/30">
              <h3 className="text-base font-bold text-[#ECEFF4]">
                Cadastrar Novo {dict.clienteSingular}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-[#D8DEE9]/60 hover:text-white"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="rounded-xl bg-[#BF616A]/20 border border-[#BF616A]/40 p-2.5 text-xs text-[#BF616A]">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmitNovoCliente} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-[#D8DEE9] block mb-1">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: João da Silva"
                  value={novoNome}
                  onChange={(e) => setNovoNome(e.target.value)}
                  className="w-full rounded-xl border border-[#4C566A]/40 bg-[#3B4252] p-2.5 text-xs text-[#ECEFF4] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#D8DEE9] block mb-1">
                  WhatsApp com DDD (apenas dígitos) *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Ex: 11999998888"
                  value={novoTelefone}
                  onChange={(e) => setNovoTelefone(e.target.value.replace(/\D/g, ''))}
                  className="w-full rounded-xl border border-[#4C566A]/40 bg-[#3B4252] p-2.5 text-xs text-[#ECEFF4] font-mono focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#D8DEE9] block mb-1">
                    Etapa Inicial
                  </label>
                  <select
                    value={novaEtapa}
                    onChange={(e) => setNovaEtapa(e.target.value)}
                    className="w-full rounded-xl border border-[#4C566A]/40 bg-[#3B4252] p-2.5 text-xs text-[#ECEFF4] focus:outline-none"
                  >
                    {etapasConfig.map((et) => (
                      <option key={et.id} value={et.id}>
                        {et.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#D8DEE9] block mb-1">
                    Valor Gasto Inicial (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={novoValor}
                    onChange={(e) => setNovoValor(e.target.value)}
                    className="w-full rounded-xl border border-[#4C566A]/40 bg-[#3B4252] p-2.5 text-xs text-[#ECEFF4] font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-[#4C566A]/40 bg-[#3B4252] px-4 py-2 text-xs font-bold text-[#D8DEE9] hover:bg-[#4C566A]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-xl bg-[#88C0D0] px-5 py-2 text-xs font-black text-[#242933] hover:bg-[#88C0D0]/90 transition"
                >
                  {isPending ? 'Salvando...' : 'Cadastrar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="mt-6">
        <CsvMigrationWizard mode="lojista" fixedTenantId={lojista.id} />
      </div>

      {dict.features.hasPets && petModalCliente && (
        <PetsManagerModal
          isOpen={Boolean(petModalCliente)}
          onClose={() => setPetModalCliente(null)}
          lojistaId={lojista.id}
          clienteId={petModalCliente.id}
          clienteNome={petModalCliente.nome}
        />
      )}

      {dict.features.hasOdontograma && odontogramaModalCliente && (
        <OdontogramaModal
          isOpen={Boolean(odontogramaModalCliente)}
          onClose={() => setOdontogramaModalCliente(null)}
          lojistaId={lojista.id}
          clienteId={odontogramaModalCliente.id}
          clienteNome={odontogramaModalCliente.nome}
          onSaved={() => {
            if (activeCliente?.id === odontogramaModalCliente.id) {
              carregarResumoOdonto(odontogramaModalCliente.id);
            }
          }}
        />
      )}

      {dict.features.hasMapaEstetico && mapaEsteticoModalCliente && (
        <MapaEsteticoModal
          isOpen={Boolean(mapaEsteticoModalCliente)}
          onClose={() => setMapaEsteticoModalCliente(null)}
          lojistaId={lojista.id}
          clienteId={mapaEsteticoModalCliente.id}
          clienteNome={mapaEsteticoModalCliente.nome}
        />
      )}

      {dict.features.hasProntuarioPsico && prontuarioPsicoModalCliente && (
        <ProntuarioPsicoModal
          isOpen={Boolean(prontuarioPsicoModalCliente)}
          onClose={() => setProntuarioPsicoModalCliente(null)}
          lojistaId={lojista.id}
          clienteId={prontuarioPsicoModalCliente.id}
          clienteNome={prontuarioPsicoModalCliente.nome}
        />
      )}

      {dict.features.hasFichaPodologica && fichaPodologicaModalCliente && (
        <FichaPodologicaModal
          isOpen={Boolean(fichaPodologicaModalCliente)}
          onClose={() => setFichaPodologicaModalCliente(null)}
          lojistaId={lojista.id}
          clienteId={fichaPodologicaModalCliente.id}
          clienteNome={fichaPodologicaModalCliente.nome}
        />
      )}
    </div>
  );
}
