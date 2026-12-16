'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/utils/supabase/client';
import { OPCAO2_CLASSES } from '@/lib/theme-opcao2';
import {
  X,
  Save,
  Loader2,
  Scissors,
  Sparkles,
  Copy,
  Check,
  Calendar,
  History,
} from 'lucide-react';

export interface BarbeariaBelezaDados {
  referenciaTecnica: string;
  acabamento: 'Navalha' | 'Shaver' | 'Tesoura' | 'Natural';
  finalizadorPreferido: string;
  sensibilidadeCouroPele: string;
  preferenciaConversa: 'Conversa livre' | 'Atendimento silencioso';
  intervaloRetornoDias: '7' | '15' | '21' | '30';
  dataRetornoPrevisto: string;
  observacoesGerais: string;
  historico?: { id: string; data: string; resumo: string }[];
}

interface BarbeariaBelezaModalProps {
  isOpen: boolean;
  onClose: () => void;
  lojistaId: string;
  clienteId: string;
  clienteNome: string;
  demoMode?: boolean;
  demoInitialData?: Partial<BarbeariaBelezaDados>;
  onDemoSave?: (payload: BarbeariaBelezaDados) => void;
}

const DEFAULT_DADOS: BarbeariaBelezaDados = {
  referenciaTecnica: '',
  acabamento: 'Navalha',
  finalizadorPreferido: '',
  sensibilidadeCouroPele: '',
  preferenciaConversa: 'Conversa livre',
  intervaloRetornoDias: '15',
  dataRetornoPrevisto: '',
  observacoesGerais: '',
  historico: [],
};

export function BarbeariaBelezaModal({
  isOpen,
  onClose,
  lojistaId,
  clienteId,
  clienteNome,
  demoMode = false,
  demoInitialData,
  onDemoSave,
}: BarbeariaBelezaModalProps) {
  const supabase = createClient();

  const [dados, setDados] = useState<BarbeariaBelezaDados>(DEFAULT_DADOS);
  const [fichaId, setFichaId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [resumoCliente, setResumoCliente] = useState('');
  const [copiado, setCopiado] = useState(false);

  const loadFicha = useCallback(async () => {
    if (demoMode) {
      setDados({
        ...DEFAULT_DADOS,
        ...(demoInitialData || {}),
        historico: Array.isArray(demoInitialData?.historico) ? demoInitialData.historico : [],
      });
      setLoading(false);
      return;
    }

    if (!lojistaId || !clienteId) return;
    setLoading(true);
    setErrorMessage(null);

    try {
      const { data, error } = await supabase
        .from('fichas_clinicas')
        .select('id, dados_json, observacoes_gerais')
        .eq('lojista_id', lojistaId)
        .eq('cliente_id', clienteId)
        .eq('tipo_ficha', 'barbearia_beleza')
        .maybeSingle();

      if (error) {
        setErrorMessage('Não foi possível carregar a ficha de atendimento.');
        return;
      }

      if (data) {
        setFichaId(data.id);
        const json = (data.dados_json || {}) as Partial<BarbeariaBelezaDados>;
        setDados({
          ...DEFAULT_DADOS,
          ...json,
          observacoesGerais: json.observacoesGerais ?? data.observacoes_gerais ?? '',
          historico: Array.isArray(json.historico) ? json.historico : [],
        });
      } else {
        setFichaId(null);
        setDados(DEFAULT_DADOS);
      }
    } finally {
      setLoading(false);
    }
  }, [demoMode, demoInitialData, lojistaId, clienteId, supabase]);

  useEffect(() => {
    if (isOpen) {
      setSuccessMessage(null);
      setErrorMessage(null);
      setResumoCliente('');
      loadFicha();
    }
  }, [isOpen, loadFicha]);

  if (!isOpen) return null;

  const handleSave = async () => {
    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const novoHistoricoItem = dados.referenciaTecnica.trim()
      ? {
          id: `${Date.now()}`,
          data: new Date().toLocaleDateString('pt-BR'),
          resumo: `${dados.referenciaTecnica.trim()} (${dados.acabamento}) • Retorno ${dados.intervaloRetornoDias}d`,
        }
      : null;

    const payload: BarbeariaBelezaDados = {
      ...dados,
      historico: novoHistoricoItem
        ? [novoHistoricoItem, ...(dados.historico || [])].slice(0, 10)
        : dados.historico || [],
    };

    try {
      if (demoMode) {
        setDados(payload);
        onDemoSave?.(payload);
        setSuccessMessage('Anotações salvas em memória (Modo Demo).');
        return;
      }

      if (fichaId) {
        const { error } = await supabase
          .from('fichas_clinicas')
          .update({
            dados_json: payload,
            observacoes_gerais: payload.observacoesGerais || null,
          })
          .eq('id', fichaId)
          .eq('lojista_id', lojistaId);

        if (error) {
          setErrorMessage(`Erro ao atualizar ficha: ${error.message}`);
          return;
        }
      } else {
        const { data, error } = await supabase
          .from('fichas_clinicas')
          .insert({
            lojista_id: lojistaId,
            cliente_id: clienteId,
            tipo_ficha: 'barbearia_beleza',
            dados_json: payload,
            observacoes_gerais: payload.observacoesGerais || null,
          })
          .select('id')
          .single();

        if (error) {
          setErrorMessage(`Erro ao salvar ficha: ${error.message}`);
          return;
        }
        if (data) setFichaId(data.id);
      }

      setDados(payload);
      setSuccessMessage('Ficha de Barbearia & Beleza salva com sucesso.');
    } finally {
      setSaving(false);
    }
  };

  const handleGerarResumo = () => {
    const linhas = [
      `Olá, ${clienteNome}! ✂️ Segue o resumo do seu atendimento:`,
      '',
      dados.referenciaTecnica.trim()
        ? `• *Referência do serviço:* ${dados.referenciaTecnica.trim()} (${dados.acabamento})`
        : null,
      dados.finalizadorPreferido.trim()
        ? `• *Finalizador utilizado:* ${dados.finalizadorPreferido.trim()}`
        : null,
      `• *Retorno ideal:* em ${dados.intervaloRetornoDias} dias${
        dados.dataRetornoPrevisto.trim() ? ` (${dados.dataRetornoPrevisto.trim()})` : ''
      }`,
      dados.observacoesGerais.trim() ? `• *Observações:* ${dados.observacoesGerais.trim()}` : null,
    ].filter((l) => l !== null);

    setResumoCliente(linhas.join('\n'));
    setCopiado(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl border border-[#DFD2BA] bg-gradient-to-br from-[#FFF9F2] via-[#FDF3E7] to-[#F8E7D3] p-5 sm:p-6 shadow-2xl text-[#2E3440]">
        {/* Cabeçalho */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#DFD2BA]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D99B72] bg-[#FCE9D8] text-[#8F3F1A]">
              <Scissors className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#2E3440]">
                Ficha Técnica — Barbearia & Beleza
              </h2>
              <p className="text-xs text-[#4C566A]">
                Cliente: <strong className="text-[#2E3440]">{clienteNome}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar ficha"
            className="rounded-lg border border-[#DFD2BA] bg-[#FFFFFF] p-1.5 text-[#4C566A] hover:bg-[#F3E2CA]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12 text-sm text-[#4C566A] gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Carregando ficha...</span>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {/* Referência Técnica */}
            <div>
              <label className="block text-xs font-bold text-[#2E3440] mb-1">
                Referência Técnica do Serviço (corte, máquina/pente, fórmula de coloração, formato)
              </label>
              <input
                type="text"
                value={dados.referenciaTecnica}
                onChange={(e) => setDados({ ...dados, referenciaTecnica: e.target.value })}
                placeholder="Ex: Degradê navalhado na 0.5, topo na tesoura; ou Alongamento amendoado gel..."
                className="w-full rounded-xl border border-[#DFD2BA] bg-[#FFFFFF] px-3 py-2 text-xs text-[#2E3440] focus:border-[#C25E2E] focus:outline-none"
              />
            </div>

            {/* Acabamento & Finalizador */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#2E3440] mb-1">
                  Estilo de Acabamento
                </label>
                <select
                  value={dados.acabamento}
                  onChange={(e) =>
                    setDados({
                      ...dados,
                      acabamento: e.target.value as BarbeariaBelezaDados['acabamento'],
                    })
                  }
                  className="w-full rounded-xl border border-[#DFD2BA] bg-[#FFFFFF] px-3 py-2 text-xs text-[#2E3440] focus:border-[#C25E2E] focus:outline-none"
                >
                  <option value="Navalha">Navalha</option>
                  <option value="Shaver">Shaver</option>
                  <option value="Tesoura">Tesoura</option>
                  <option value="Natural">Natural</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#2E3440] mb-1">
                  Finalizador / Produto Preferido
                </label>
                <input
                  type="text"
                  value={dados.finalizadorPreferido}
                  onChange={(e) => setDados({ ...dados, finalizadorPreferido: e.target.value })}
                  placeholder="Ex: Pomada matte, óleo de barba, protetor térmico"
                  className="w-full rounded-xl border border-[#DFD2BA] bg-[#FFFFFF] px-3 py-2 text-xs text-[#2E3440] focus:border-[#C25E2E] focus:outline-none"
                />
              </div>
            </div>

            {/* Sensibilidade & Preferência de Atendimento */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#2E3440] mb-1">
                  Sensibilidade de Pele / Couro Cabeludo
                </label>
                <input
                  type="text"
                  value={dados.sensibilidadeCouroPele}
                  onChange={(e) => setDados({ ...dados, sensibilidadeCouroPele: e.target.value })}
                  placeholder="Ex: Pele sensível na região do pescoço"
                  className="w-full rounded-xl border border-[#DFD2BA] bg-[#FFFFFF] px-3 py-2 text-xs text-[#2E3440] focus:border-[#C25E2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#2E3440] mb-1">
                  Preferência de Atendimento
                </label>
                <select
                  value={dados.preferenciaConversa}
                  onChange={(e) =>
                    setDados({
                      ...dados,
                      preferenciaConversa: e.target.value as BarbeariaBelezaDados['preferenciaConversa'],
                    })
                  }
                  className="w-full rounded-xl border border-[#DFD2BA] bg-[#FFFFFF] px-3 py-2 text-xs text-[#2E3440] focus:border-[#C25E2E] focus:outline-none"
                >
                  <option value="Conversa livre">Conversa livre</option>
                  <option value="Atendimento silencioso">Atendimento silencioso</option>
                </select>
              </div>
            </div>

            {/* Ciclo de Retorno */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#2E3440] mb-1">
                  Ciclo de Retorno Ideal
                </label>
                <select
                  value={dados.intervaloRetornoDias}
                  onChange={(e) =>
                    setDados({
                      ...dados,
                      intervaloRetornoDias: e.target.value as BarbeariaBelezaDados['intervaloRetornoDias'],
                    })
                  }
                  className="w-full rounded-xl border border-[#DFD2BA] bg-[#FFFFFF] px-3 py-2 text-xs tabular-nums text-[#2E3440] focus:border-[#C25E2E] focus:outline-none"
                >
                  <option value="7">7 dias</option>
                  <option value="15">15 dias</option>
                  <option value="21">21 dias</option>
                  <option value="30">30 dias</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#2E3440] mb-1">
                  Data Prevista de Retorno
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#4C566A]" />
                  <input
                    type="text"
                    value={dados.dataRetornoPrevisto}
                    onChange={(e) => setDados({ ...dados, dataRetornoPrevisto: e.target.value })}
                    placeholder="DD/MM/AAAA"
                    className="w-full rounded-xl border border-[#DFD2BA] bg-[#FFFFFF] pl-8 pr-3 py-2 text-xs font-mono tabular-nums text-[#2E3440] focus:border-[#C25E2E] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Observações */}
            <div>
              <label className="block text-xs font-bold text-[#2E3440] mb-1">
                Observações Gerais
              </label>
              <textarea
                rows={2}
                value={dados.observacoesGerais}
                onChange={(e) => setDados({ ...dados, observacoesGerais: e.target.value })}
                placeholder="Anotações extras da sessão..."
                className="w-full rounded-xl border border-[#DFD2BA] bg-[#FFFFFF] px-3 py-2 text-xs text-[#2E3440] focus:border-[#C25E2E] focus:outline-none"
              />
            </div>

            {/* Histórico recente */}
            {dados.historico && dados.historico.length > 0 && (
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#4C566A]">
                  <History className="h-3.5 w-3.5" />
                  Últimos registros
                </span>
                <div className="space-y-1 max-h-24 overflow-y-auto">
                  {dados.historico.map((h) => (
                    <div
                      key={h.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[#E5D5C3] bg-[#FBF2E8] px-2.5 py-1 text-[11px]"
                    >
                      <span className="truncate">{h.resumo}</span>
                      <span className="font-mono text-[10px] text-[#4C566A] tabular-nums shrink-0">
                        {h.data}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Resumo para o Cliente */}
            {resumoCliente && (
              <div className="rounded-xl border border-[#DFD2BA] bg-[#FBF2E8] p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#2E3440]">
                    Resumo pronto para revisão e envio (WhatsApp)
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(resumoCliente);
                        setCopiado(true);
                        setTimeout(() => setCopiado(false), 2500);
                      } catch {
                        // ignore
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-[#DFD2BA] bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-semibold text-[#2E3440] hover:bg-[#F3E2CA] whitespace-nowrap"
                  >
                    {copiado ? (
                      <>
                        <Check className="h-3 w-3 text-[#2F6F4E]" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={resumoCliente}
                  onChange={(e) => setResumoCliente(e.target.value)}
                  className="w-full rounded-lg border border-[#DFD2BA] bg-[#FFFFFF] p-2 text-xs text-[#2E3440] focus:border-[#C25E2E] focus:outline-none"
                />
              </div>
            )}

            {errorMessage && (
              <div className="rounded-xl border border-[#BF616A]/40 bg-[#BF616A]/10 px-3 py-2 text-xs text-[#BF616A]">
                {errorMessage}
              </div>
            )}
            {successMessage && (
              <div className="rounded-xl border border-[#2F6F4E]/40 bg-[#A3BE8C]/20 px-3 py-2 text-xs text-[#2F6F4E] font-medium">
                {successMessage}
              </div>
            )}

            {/* Rodapé de Ações */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-[#DFD2BA]">
              <button
                type="button"
                onClick={handleGerarResumo}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD2BA] bg-[#FBF2E8] px-3.5 py-2 text-xs font-semibold text-[#8F3F1A] hover:bg-[#F3E2CA] whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Gerar Resumo para o Cliente</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className={`px-5 py-2.5 disabled:opacity-50 whitespace-nowrap ${OPCAO2_CLASSES.peachCta}`}
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Salvando...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>Salvar Ficha</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
