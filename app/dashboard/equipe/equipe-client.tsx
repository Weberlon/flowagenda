'use client';

import React, { useMemo, useState } from 'react';
import {
  UserPlus,
  Users,
  CheckCircle2,
  XCircle,
  Pencil,
  Trash2,
  Sparkles,
  AlertTriangle,
  MessageCircle,
  Loader2,
} from 'lucide-react';
import { getWhatsAppComercialUrl } from '@/lib/contact';

export interface ProfissionalItem {
  id: string;
  nome: string;
  especialidade: string | null;
  ativo: boolean;
  created_at?: string;
}

interface EquipeClientProps {
  initialProfissionais: ProfissionalItem[];
  limites: {
    tetoBase: number;
    extrasContratados: number;
    tetoTotal: number;
    tier: string;
  };
  nomeEstabelecimento: string;
}

export function EquipeClient({
  initialProfissionais,
  limites,
  nomeEstabelecimento,
}: EquipeClientProps) {
  const [profissionais, setProfissionais] = useState<ProfissionalItem[]>(initialProfissionais);
  const [nome, setNome] = useState('');
  const [especialidade, setEspecialidade] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const ativosCount = useMemo(
    () => profissionais.filter((p) => p.ativo).length,
    [profissionais]
  );
  const atingiuTeto = ativosCount >= limites.tetoTotal;
  const percentualUso = Math.min(100, Math.round((ativosCount / Math.max(1, limites.tetoTotal)) * 100));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim()) return;
    setLoading(true);
    setFeedback(null);

    try {
      const isEditing = Boolean(editingId);
      const res = await fetch('/api/dashboard/equipe', {
        method: isEditing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isEditing
            ? { id: editingId, nome: nome.trim(), especialidade: especialidade.trim() }
            : { nome: nome.trim(), especialidade: especialidade.trim() }
        ),
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Erro ao salvar profissional.' });
        return;
      }

      if (isEditing) {
        setProfissionais((prev) =>
          prev.map((p) => (p.id === editingId ? data.profissional : p))
        );
        setFeedback({ type: 'success', text: 'Profissional atualizado com sucesso.' });
      } else {
        setProfissionais((prev) => [data.profissional, ...prev]);
        setFeedback({ type: 'success', text: 'Profissional adicionado à equipe.' });
      }

      setNome('');
      setEspecialidade('');
      setEditingId(null);
    } catch {
      setFeedback({ type: 'error', text: 'Falha de conexão ao salvar profissional.' });
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleAtivo(prof: ProfissionalItem) {
    setActionId(prof.id);
    setFeedback(null);
    try {
      const res = await fetch('/api/dashboard/equipe', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: prof.id, ativo: !prof.ativo }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Não foi possível alterar o status.' });
        return;
      }
      setProfissionais((prev) => prev.map((p) => (p.id === prof.id ? data.profissional : p)));
    } catch {
      setFeedback({ type: 'error', text: 'Falha de conexão ao atualizar status.' });
    } finally {
      setActionId(null);
    }
  }

  async function handleDelete(prof: ProfissionalItem) {
    setActionId(prof.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/dashboard/equipe?id=${encodeURIComponent(prof.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Erro ao excluir profissional.' });
        return;
      }
      setProfissionais((prev) => prev.filter((p) => p.id !== prof.id));
      setFeedback({ type: 'success', text: 'Profissional removido.' });
    } catch {
      setFeedback({ type: 'error', text: 'Falha de conexão ao remover profissional.' });
    } finally {
      setActionId(null);
    }
  }

  function startEdit(prof: ProfissionalItem) {
    setEditingId(prof.id);
    setNome(prof.nome);
    setEspecialidade(prof.especialidade || '');
    setFeedback(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setNome('');
    setEspecialidade('');
  }

  const whatsappVagaExtraUrl = getWhatsAppComercialUrl(
    `Olá! Sou da ${nomeEstabelecimento} e quero contratar +1 Profissional Extra (R$ 20,00/mês) no FlowAgenda.`
  );

  return (
    <div className="space-y-6">
      {/* Cabeçalho + Medidor de Vagas */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#ECEFF4]">Gestão de Equipe</h1>
          <p className="text-sm text-[#D8DEE9]/80">
            Cadastre os profissionais que atendem na sua agenda e acompanhe o limite do seu plano.
          </p>
        </div>

        <div className="rounded-2xl border border-[#4C566A] bg-[#2E3440] px-4 py-3 min-w-[240px]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#D8DEE9]">
            <span className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-[#88C0D0]" />
              Vagas Ativas
            </span>
            <span className="font-mono tabular-nums text-[#ECEFF4]">
              {ativosCount} / {limites.tetoTotal}
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#242933]">
            <div
              className={`h-full transition-all duration-300 ${
                atingiuTeto ? 'bg-[#EBCB8B]' : 'bg-[#88C0D0]'
              }`}
              style={{ width: `${percentualUso}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-[#D8DEE9]/70">
            Base do plano: {limites.tetoBase}
            {limites.extrasContratados > 0
              ? ` + ${limites.extrasContratados} extra(s)`
              : ''}
          </p>
        </div>
      </div>

      {/* Alerta de Teto Atingido + CTA Vaga Extra */}
      {atingiuTeto && (
        <div className="flex flex-col gap-4 rounded-2xl border border-[#EBCB8B]/40 bg-[#EBCB8B]/10 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#EBCB8B]" />
            <div>
              <h2 className="text-sm font-bold text-[#ECEFF4]">
                Limite de profissionais ativos atingido ({ativosCount}/{limites.tetoTotal})
              </h2>
              <p className="mt-0.5 text-xs text-[#D8DEE9]/80">
                Para cadastrar mais profissionais na agenda, adicione uma vaga extra por{' '}
                <strong className="text-[#ECEFF4]">+ R$ 20,00/mês</strong> ou faça upgrade de plano.
              </p>
            </div>
          </div>
          <a
            href={whatsappVagaExtraUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#A3BE8C] px-4 py-2.5 text-xs font-bold text-[#242933] transition-colors hover:bg-[#b5ce9f]"
          >
            <MessageCircle className="h-4 w-4" />
            Contratar Vaga Extra (+ R$ 20/mês)
          </a>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Formulário Adicionar / Editar */}
        <div className="col-span-1 h-fit rounded-2xl border border-[#3B4252] bg-[#2E3440] p-6 shadow-lg">
          <h2 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#ECEFF4]">
            <UserPlus className="h-4 w-4 text-[#88C0D0]" />
            {editingId ? 'Editar Profissional' : 'Novo Profissional'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#D8DEE9]">
                Nome completo *
              </label>
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Dra. Camila Rocha"
                required
                className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3.5 py-2.5 text-sm text-[#ECEFF4] placeholder:text-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#D8DEE9]">
                Especialidade / Cargo
              </label>
              <input
                type="text"
                value={especialidade}
                onChange={(e) => setEspecialidade(e.target.value)}
                placeholder="Ex: Harmonização Facial, Barbeiro, Psicóloga"
                className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3.5 py-2.5 text-sm text-[#ECEFF4] placeholder:text-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
              />
            </div>

            {feedback && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                  feedback.type === 'success'
                    ? 'border-[#A3BE8C]/40 bg-[#A3BE8C]/10 text-[#A3BE8C]'
                    : 'border-[#BF616A]/40 bg-[#BF616A]/10 text-[#BF616A]'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={loading || (!editingId && atingiuTeto)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#88C0D0] px-4 py-2.5 text-sm font-bold text-[#242933] transition-colors hover:bg-[#9fd0de] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingId ? 'Salvar Alterações' : 'Adicionar à Equipe'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="rounded-xl border border-[#4C566A] bg-[#242933] px-3.5 py-2.5 text-xs font-semibold text-[#D8DEE9] hover:bg-[#3B4252]"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Lista de Profissionais */}
        <div className="col-span-1 rounded-2xl border border-[#3B4252] bg-[#2E3440] p-6 shadow-lg lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#ECEFF4]">
              Profissionais Cadastrados
            </h2>
            <span className="rounded-lg border border-[#3B4252] bg-[#242933] px-2.5 py-1 font-mono text-xs font-semibold text-[#88C0D0]">
              {profissionais.length} total
            </span>
          </div>

          {profissionais.length === 0 ? (
            <div className="flex h-40 flex-col items-center justify-center rounded-xl border border-dashed border-[#3B4252] bg-[#242933]/50 p-6 text-center">
              <Sparkles className="mb-2 h-6 w-6 text-[#88C0D0]" />
              <p className="text-sm font-semibold text-[#ECEFF4]">Nenhum profissional cadastrado</p>
              <p className="mt-1 text-xs text-[#D8DEE9]/70">
                Adicione o primeiro profissional ao lado para habilitar a escolha na vitrine.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {profissionais.map((prof) => {
                const isBusy = actionId === prof.id;
                return (
                  <div
                    key={prof.id}
                    className="flex flex-col gap-3 rounded-xl border border-[#3B4252] bg-[#242933]/60 p-4 transition-all hover:bg-[#3B4252]/40 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-[#ECEFF4]">{prof.nome}</h3>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            prof.ativo
                              ? 'bg-[#A3BE8C]/15 text-[#A3BE8C]'
                              : 'bg-[#4C566A]/30 text-[#D8DEE9]/60'
                          }`}
                        >
                          {prof.ativo ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" /> Ativo
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3 w-3" /> Inativo
                            </>
                          )}
                        </span>
                      </div>
                      {prof.especialidade && (
                        <p className="mt-0.5 text-xs text-[#D8DEE9]/70">{prof.especialidade}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleAtivo(prof)}
                        className="rounded-lg border border-[#4C566A] bg-[#2E3440] px-3 py-1.5 text-xs font-medium text-[#D8DEE9] transition-colors hover:bg-[#3B4252] disabled:opacity-50"
                      >
                        {prof.ativo ? 'Desativar' : 'Reativar'}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => startEdit(prof)}
                        aria-label={`Editar ${prof.nome}`}
                        className="rounded-lg border border-[#4C566A] bg-[#2E3440] p-1.5 text-[#88C0D0] transition-colors hover:bg-[#3B4252] disabled:opacity-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(prof)}
                        aria-label={`Excluir ${prof.nome}`}
                        className="rounded-lg border border-[#4C566A] bg-[#2E3440] p-1.5 text-[#BF616A] transition-colors hover:bg-[#BF616A]/15 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
