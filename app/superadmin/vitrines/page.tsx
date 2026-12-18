'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Palette, Save, Loader2, CheckCircle2 } from 'lucide-react';
import {
  VITRINE_THEMES,
  type VitrineConfig,
  type VitrinePhotoSet,
  type VitrineThemeId,
} from '@/src/config/vitrine-themes';
import { resolveNichoMedia } from '@/src/config/nicho-media';
import { DemoLinkGenerator } from '@/src/components/superadmin/DemoLinkGenerator';

const DEMO_PREVIEW_LOJISTA: LojistaItem = {
  id: 'demo-preview',
  nome_estabelecimento: 'Clínica Modelo (Prévia Sem Banco)',
  slug_subdominio: 'clinica-modelo',
};

interface LojistaItem {
  id: string;
  nome_estabelecimento: string;
  slug_subdominio: string;
  configuracoes?: {
    vitrine_config?: VitrineConfig;
  } | null;
}

export default function SuperAdminVitrinesPage() {
  const [lojistas, setLojistas] = useState<LojistaItem[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [themeId, setThemeId] = useState<VitrineThemeId>('damasco-editorial');
  const [photoSet, setPhotoSet] = useState<VitrinePhotoSet>('set-a');
  const [customHeroUrl, setCustomHeroUrl] = useState('');
  const [customLogoUrl, setCustomLogoUrl] = useState('');
  const [customEstruturaUrls, setCustomEstruturaUrls] = useState('');
  const [customEquipeUrls, setCustomEquipeUrls] = useState('');
  const [customHeadline, setCustomHeadline] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/superadmin/vitrine-config')
      .then(async (r) => {
        const data = await r.json().catch(() => ({}));
        const list: LojistaItem[] = r.ok && Array.isArray(data.lojistas) ? data.lojistas : [];
        if (list.length === 0) {
          setLojistas([DEMO_PREVIEW_LOJISTA]);
          setSelectedId(DEMO_PREVIEW_LOJISTA.id);
          setFeedback('Modo Prévia ativo (nenhum lojista no banco ainda — teste os 5 presets abaixo).');
          return;
        }
        setLojistas(list);
        setSelectedId(list[0].id);
        const cfg = list[0].configuracoes?.vitrine_config;
        if (cfg?.themeId) setThemeId(cfg.themeId);
        if (cfg?.photoSet) setPhotoSet(cfg.photoSet);
        setCustomHeroUrl(cfg?.customHeroUrl || '');
        setCustomHeadline(cfg?.customHeadline || '');
      })
      .finally(() => setLoading(false));
  }, []);

  function handleSelectLojista(id: string) {
    setSelectedId(id);
    setFeedback(null);
    const found = lojistas.find((l) => l.id === id);
    const cfg = found?.configuracoes?.vitrine_config;
    setThemeId(cfg?.themeId || 'damasco-editorial');
    setPhotoSet(cfg?.photoSet || 'set-a');
    setCustomHeroUrl(cfg?.customHeroUrl || '');
    setCustomHeadline(cfg?.customHeadline || '');
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId) return;
    if (selectedId === 'demo-preview') {
      setFeedback('Prévia atualizada em memória (sem lojista no banco).');
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/superadmin/vitrine-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lojistaId: selectedId,
          vitrineConfig: {
            themeId,
            photoSet,
            customHeroUrl: customHeroUrl.trim() || undefined,
            customLogoUrl: customLogoUrl.trim() || undefined,
            customEstruturaUrls: customEstruturaUrls
              .split('\n')
              .map((u) => u.trim())
              .filter(Boolean),
            customEquipeUrls: customEquipeUrls
              .split('\n')
              .map((u) => u.trim())
              .filter(Boolean),
            customHeadline: customHeadline.trim() || undefined,
          },
        }),
      });
      if (res.ok) {
        setFeedback('Configuração da vitrine salva com sucesso!');
      } else {
        setFeedback('Erro ao salvar configuração.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#242933] text-[#ECEFF4] p-4 sm:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <Link
            href="/superadmin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#88C0D0] hover:underline mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar ao SuperAdmin
          </Link>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-[#ECEFF4]">
            <Palette className="h-6 w-6 text-[#88C0D0]" />
            Vitrines & Marca (/p/[slug])
          </h1>
          <p className="text-xs text-[#D8DEE9]/75">
            Escolha o preset editorial, conjunto de fotos e personalização de marca por tenant.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-sm text-[#D8DEE9]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Carregando lojistas...
          </div>
        ) : (
          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-[#4C566A]/60 bg-[#2E3440] p-6 shadow-xl space-y-5"
          >
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#D8DEE9]">
                Estabelecimento (Tenant)
              </label>
              <select
                value={selectedId}
                onChange={(e) => handleSelectLojista(e.target.value)}
                className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3.5 py-2.5 text-sm text-[#ECEFF4]"
              >
                {lojistas.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.nome_estabelecimento} ({l.slug_subdominio})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-[#D8DEE9]">
                Preset Editorial (5 opções)
              </label>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {Object.values(VITRINE_THEMES).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThemeId(t.id)}
                    className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                      themeId === t.id
                        ? 'border-[#88C0D0] bg-[#3B4252]'
                        : 'border-[#4C566A]/60 bg-[#242933] hover:bg-[#3B4252]/60'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#ECEFF4]">{t.nome}</p>
                    <p className="mt-0.5 text-[11px] text-[#D8DEE9]/70">{t.descricao}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#D8DEE9]">
                  Conjunto de Fotos
                </label>
                <select
                  value={photoSet}
                  onChange={(e) => setPhotoSet(e.target.value as VitrinePhotoSet)}
                  className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3.5 py-2.5 text-xs text-[#ECEFF4]"
                >
                  <option value="set-a">Set A (Principal)</option>
                  <option value="set-b">Set B (Estrutura 1)</option>
                  <option value="set-c">Set C (Estrutura 2)</option>
                  <option value="set-d">Set D (Estrutura 3)</option>
                  <option value="set-e">Set E (Especialista 1)</option>
                  <option value="set-f">Set F (Especialista 2)</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#D8DEE9]">
                  URL Hero Própria (opcional)
                </label>
                <input
                  type="url"
                  value={customHeroUrl}
                  onChange={(e) => setCustomHeroUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3.5 py-2.5 text-xs text-[#ECEFF4]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#D8DEE9]">
                Upload de Logo da Empresa (opcional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === 'string') setCustomLogoUrl(reader.result);
                  };
                  reader.readAsDataURL(file);
                }}
                className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3.5 py-2 text-xs text-[#ECEFF4] file:mr-3 file:rounded-lg file:border-0 file:bg-[#88C0D0] file:px-3 file:py-1 file:text-xs file:font-bold file:text-[#242933]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#D8DEE9]">
                  Fotos Próprias de Estrutura (1 URL por linha, opcional)
                </label>
                <textarea
                  rows={2}
                  value={customEstruturaUrls}
                  onChange={(e) => setCustomEstruturaUrls(e.target.value)}
                  placeholder="https://...&#10;https://..."
                  className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs text-[#ECEFF4]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#D8DEE9]">
                  Fotos Próprias da Equipe (1 URL por linha, opcional)
                </label>
                <textarea
                  rows={2}
                  value={customEquipeUrls}
                  onChange={(e) => setCustomEquipeUrls(e.target.value)}
                  placeholder="https://...&#10;https://..."
                  className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs text-[#ECEFF4]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#D8DEE9]">
                Manchete Personalizada (opcional)
              </label>
              <input
                type="text"
                value={customHeadline}
                onChange={(e) => setCustomHeadline(e.target.value)}
                placeholder="Ex: Cuidado humano e agendamento em segundos"
                className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3.5 py-2.5 text-xs text-[#ECEFF4]"
              />
            </div>

            {feedback && (
              <div className="flex items-center gap-2 rounded-xl border border-[#A3BE8C]/40 bg-[#A3BE8C]/10 px-3.5 py-2.5 text-xs text-[#A3BE8C]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#88C0D0] px-5 py-2.5 text-xs font-bold text-[#242933] hover:bg-[#9fd0de] disabled:opacity-50 cursor-pointer"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              <span>Salvar Configuração da Vitrine</span>
            </button>
          </form>
        )}

        {/* Prévia Ao Vivo do Preset Selecionado */}
        {!loading && (() => {
          const theme = VITRINE_THEMES[themeId];
          const media = resolveNichoMedia('odontologia', photoSet, customHeroUrl);
          return (
            <div className={`rounded-2xl border p-6 shadow-xl transition ${theme.bgPage} ${theme.border} ${theme.textPrimary}`}>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-current/10">
                <div className="flex items-center gap-2.5">
                  {customLogoUrl && (
                    <img
                      src={customLogoUrl}
                      alt="Logo da empresa"
                      className="h-9 w-9 rounded-xl object-cover border border-current/15"
                    />
                  )}
                  <span className="text-xs font-bold uppercase tracking-wider opacity-75">
                    Prévia ao Vivo — {theme.nome} ({photoSet})
                  </span>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${theme.ctaClass}`}>
                  Agendar com PIN →
                </span>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12 items-center">
                <div className="sm:col-span-7 space-y-2">
                  <h2 className={`text-xl font-bold ${theme.fontHeading}`}>
                    {customHeadline.trim() || 'Cuidado humano, transparência e agendamento em segundos.'}
                  </h2>
                  <p className={`text-xs ${theme.textSecondary}`}>
                    Visualização imediata de cores, tipografia e foto selecionada para o lojista.
                  </p>
                </div>
                <div className="sm:col-span-5">
                  <img
                    src={media.hero}
                    alt="Prévia Hero"
                    className="h-36 w-full rounded-xl object-cover border border-current/15"
                  />
                </div>
              </div>
            </div>
          );
        })()}

        <DemoLinkGenerator />
      </div>
    </div>
  );
}
