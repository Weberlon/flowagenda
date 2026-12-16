'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/utils/supabase/client';
import { Pet, EspeciePet, PortePet, DocilidadePet } from '@/types/niche';
import { X, Plus, Trash2, AlertTriangle, PawPrint, ShieldAlert, Loader2, Sparkles, Copy, Check } from 'lucide-react';

interface PetsManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  lojistaId: string;
  clienteId: string;
  clienteNome: string;
  demoMode?: boolean;
  demoInitialPets?: Pet[];
  onDemoChange?: (pets: Pet[]) => void;
}

const ESPECIE_OPTIONS: { value: EspeciePet; label: string }[] = [
  { value: 'cachorro', label: 'Cachorro' },
  { value: 'gato', label: 'Gato' },
  { value: 'ave', label: 'Ave' },
  { value: 'roedor', label: 'Roedor' },
  { value: 'outro', label: 'Outro' },
];

const PORTE_OPTIONS: { value: PortePet; label: string }[] = [
  { value: 'pequeno', label: 'Pequeno' },
  { value: 'medio', label: 'Médio' },
  { value: 'grande', label: 'Grande' },
  { value: 'gigante', label: 'Gigante' },
];

const DOCILIDADE_OPTIONS: { value: DocilidadePet; label: string }[] = [
  { value: 'docil', label: 'Dócil' },
  { value: 'agitado', label: 'Agitado' },
  { value: 'arisco', label: 'Arisco' },
  { value: 'morde', label: 'Morde / Reativo' },
];

const PERFIL_MANEJO_OPTIONS = [
  'Dócil',
  'Ansioso',
  'Reativo a secador/soprador',
  'Sensível em patas/orelhas',
  'Necessita contenção leve',
] as const;

interface PetStructuredNotes {
  perfilManejo: string;
  observacaoManejo: string;
  alergiasRestricoes: string;
  padraoTosa: string;
  observacaoPelagem: string;
  intervaloRetornoDias: string;
  dataRetornoPrevisto: string;
  lembretePreventivo: string;
}

const PET_META_PREFIX = '/*PET_META*/';

function parsePetNotes(raw: string | null): PetStructuredNotes {
  if (!raw) {
    return {
      perfilManejo: 'Dócil',
      observacaoManejo: '',
      alergiasRestricoes: '',
      padraoTosa: '',
      observacaoPelagem: '',
      intervaloRetornoDias: '15',
      dataRetornoPrevisto: '',
      lembretePreventivo: '',
    };
  }
  const idx = raw.indexOf(PET_META_PREFIX);
  if (idx !== -1) {
    try {
      const parsed = JSON.parse(raw.slice(idx + PET_META_PREFIX.length)) as Partial<PetStructuredNotes>;
      return {
        perfilManejo: parsed.perfilManejo || 'Dócil',
        observacaoManejo: parsed.observacaoManejo || '',
        alergiasRestricoes: parsed.alergiasRestricoes || '',
        padraoTosa: parsed.padraoTosa || '',
        observacaoPelagem: parsed.observacaoPelagem || '',
        intervaloRetornoDias: parsed.intervaloRetornoDias || '15',
        dataRetornoPrevisto: parsed.dataRetornoPrevisto || '',
        lembretePreventivo: parsed.lembretePreventivo || '',
      };
    } catch {
      // fallback
    }
  }
  return {
    perfilManejo: 'Dócil',
    observacaoManejo: '',
    alergiasRestricoes: raw,
    padraoTosa: '',
    observacaoPelagem: '',
    intervaloRetornoDias: '15',
    dataRetornoPrevisto: '',
    lembretePreventivo: '',
  };
}

function serializePetNotes(notes: PetStructuredNotes): string | null {
  const hasAny =
    notes.observacaoManejo.trim() ||
    notes.alergiasRestricoes.trim() ||
    notes.padraoTosa.trim() ||
    notes.observacaoPelagem.trim() ||
    notes.dataRetornoPrevisto.trim() ||
    notes.lembretePreventivo.trim() ||
    notes.perfilManejo !== 'Dócil';

  if (!hasAny) return null;
  const resumoLegivel = [
    notes.alergiasRestricoes.trim() ? `Alertas: ${notes.alergiasRestricoes.trim()}` : null,
    `Manejo: ${notes.perfilManejo}`,
    notes.padraoTosa.trim() ? `Tosa: ${notes.padraoTosa.trim()}` : null,
  ]
    .filter(Boolean)
    .join(' | ');

  return `${resumoLegivel}\n${PET_META_PREFIX}${JSON.stringify(notes)}`;
}

export function PetsManagerModal({
  isOpen,
  onClose,
  lojistaId,
  clienteId,
  clienteNome,
  demoMode = false,
  demoInitialPets,
  onDemoChange,
}: PetsManagerModalProps) {
  const supabase = React.useMemo(() => createClient(), []);

  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Campos do formulário de criação
  const [showNovoPet, setShowNovoPet] = useState(false);
  const [nome, setNome] = useState('');
  const [especie, setEspecie] = useState<EspeciePet>('cachorro');
  const [raca, setRaca] = useState('');
  const [porte, setPorte] = useState<PortePet>('medio');
  const [pesoKg, setPesoKg] = useState('');
  const [docilidade, setDocilidade] = useState<DocilidadePet>('docil');
  const [alergiasObservacoes, setAlergiasObservacoes] = useState('');
  const [perfilManejo, setPerfilManejo] = useState<string>('Dócil');
  const [observacaoManejo, setObservacaoManejo] = useState('');
  const [padraoTosa, setPadraoTosa] = useState('');
  const [observacaoPelagem, setObservacaoPelagem] = useState('');
  const [intervaloRetornoDias, setIntervaloRetornoDias] = useState('15');
  const [dataRetornoPrevisto, setDataRetornoPrevisto] = useState('');
  const [lembretePreventivo, setLembretePreventivo] = useState('');
  const [resumoTutorPorPet, setResumoTutorPorPet] = useState<Record<string, string>>({});
  const [copiadoPetId, setCopiadoPetId] = useState<string | null>(null);

  const fetchPets = useCallback(async () => {
    if (demoMode) {
      setErrorMessage(null);
      setPets(Array.isArray(demoInitialPets) ? demoInitialPets : []);
      setLoading(false);
      return;
    }

    if (!lojistaId || !clienteId) return;
    setLoading(true);
    setErrorMessage(null);

    try {
      const { data, error } = await supabase
        .from('pets')
        .select('*')
        .eq('lojista_id', lojistaId)
        .eq('cliente_id', clienteId)
        .order('created_at', { ascending: false });

      if (error) {
        setErrorMessage(`Erro ao carregar pets: ${error.message}`);
        setPets([]);
      } else {
        setPets((data || []) as Pet[]);
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao buscar pets.');
    } finally {
      setLoading(false);
    }
  }, [supabase, lojistaId, clienteId, demoMode, demoInitialPets]);

  useEffect(() => {
    if (isOpen) {
      fetchPets();
    }
  }, [isOpen, fetchPets]);

  const resetForm = () => {
    setNome('');
    setEspecie('cachorro');
    setRaca('');
    setPorte('medio');
    setPesoKg('');
    setDocilidade('docil');
    setAlergiasObservacoes('');
  };

  const handleCreatePet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) {
      setErrorMessage('Informe o nome do pet.');
      return;
    }

    setSaving(true);
    setErrorMessage(null);

    try {
      const parsedPeso = pesoKg.trim() ? Number(pesoKg.replace(',', '.')) : null;
      const pesoValido = parsedPeso !== null && !Number.isNaN(parsedPeso) ? parsedPeso : null;

      const serializedNotes = serializePetNotes({
        perfilManejo,
        observacaoManejo,
        alergiasRestricoes: alergiasObservacoes,
        padraoTosa,
        observacaoPelagem,
        intervaloRetornoDias,
        dataRetornoPrevisto,
        lembretePreventivo,
      });

      if (demoMode) {
        const agora = new Date().toISOString();
        const novoPet: Pet = {
          id: `demo-pet-${Date.now()}`,
          lojista_id: lojistaId,
          cliente_id: clienteId,
          nome: nome.trim(),
          especie,
          raca: raca.trim() || null,
          porte,
          peso_kg: pesoValido,
          docilidade,
          alergias_observacoes: serializedNotes,
          created_at: agora,
          updated_at: agora,
        };
        const proximos = [novoPet, ...pets];
        setPets(proximos);
        onDemoChange?.(proximos);
        resetForm();
        return;
      }

      const { data, error } = await supabase
        .from('pets')
        .insert({
          lojista_id: lojistaId,
          cliente_id: clienteId,
          nome: nome.trim(),
          especie,
          raca: raca.trim() || null,
          porte,
          peso_kg: pesoValido,
          docilidade,
          alergias_observacoes: serializedNotes,
        })
        .select('*')
        .single();

      if (error) {
        setErrorMessage(`Erro ao cadastrar pet: ${error.message}`);
        return;
      }

      if (data) {
        setPets((prev) => [data as Pet, ...prev]);
        resetForm();
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Falha ao salvar pet.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePet = async (petId: string) => {
    if (!confirm('Tem certeza que deseja excluir este pet?')) return;

    setDeletingId(petId);
    setErrorMessage(null);

    try {
      if (demoMode) {
        const proximos = pets.filter((p) => p.id !== petId);
        setPets(proximos);
        onDemoChange?.(proximos);
        return;
      }

      const { error } = await supabase
        .from('pets')
        .delete()
        .eq('id', petId)
        .eq('lojista_id', lojistaId);

      if (error) {
        setErrorMessage(`Erro ao excluir pet: ${error.message}`);
        return;
      }

      setPets((prev) => prev.filter((p) => p.id !== petId));
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Falha ao excluir pet.');
    } finally {
      setDeletingId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl border border-[#D99B72]/45 bg-gradient-to-b from-[#2E3440] to-[#262C37] text-[#ECEFF4] shadow-2xl overflow-hidden my-auto">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#D99B72]/30 bg-[#3B4252]">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#FCE9D8]/15 border border-[#D99B72]/40 flex items-center justify-center text-[#F4D3B8]">
              <PawPrint className="w-5 h-5" />
            </div>
            <div>
              <h2
                className="text-base sm:text-lg font-bold text-[#ECEFF4]"
                style={{ fontFamily: "'Fraunces', Georgia, serif" }}
              >
                Pets de {clienteNome}
              </h2>
              <p className="text-xs text-[#D8DEE9]/70">
                Gerencie os animais vinculados a este tutor, porte e alertas de manejo.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#D8DEE9]/70 hover:bg-[#434C5E] hover:text-[#ECEFF4] transition"
            aria-label="Fechar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[82vh] overflow-y-auto">
          {errorMessage && (
            <div className="rounded-xl border border-[#BF616A]/60 bg-[#BF616A]/15 p-3 text-xs text-[#ECEFF4] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#BF616A] shrink-0" />
                <span>{errorMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="text-[#D8DEE9]/70 hover:text-white"
              >
                ✕
              </button>
            </div>
          )}

          {/* Lista de Pets Cadastrados */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4D3B8]">
                Pets Cadastrados ({pets.length})
              </h3>
              <button
                type="button"
                onClick={() => setShowNovoPet((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D99B72] bg-gradient-to-r from-[#FCE9D8] to-[#F4D3B8] hover:brightness-[0.98] px-3.5 py-2 text-xs font-bold text-[#2E3440] transition cursor-pointer whitespace-nowrap shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showNovoPet ? 'Fechar' : 'Novo Pet'}</span>
              </button>
            </div>

            {loading ? (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-[#88C0D0]">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Carregando pets...</span>
              </div>
            ) : pets.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#4C566A] bg-[#3B4252]/40 p-6 text-center text-xs text-[#D8DEE9]/60">
                Nenhum pet cadastrado para este tutor ainda. Adicione o primeiro abaixo.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {pets.map((pet) => {
                  const isDocilidadeCritica = pet.docilidade === 'arisco' || pet.docilidade === 'morde';
                  const hasAlergia = Boolean(pet.alergias_observacoes?.trim());

                  return (
                    <div
                      key={pet.id}
                      className={`rounded-xl border p-4 bg-[#3B4252] transition ${
                        isDocilidadeCritica
                          ? 'border-[#BF616A]/70'
                          : hasAlergia
                            ? 'border-[#EBCB8B]/60'
                            : 'border-[#4C566A]/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[#ECEFF4]">
                              {pet.nome}
                            </span>
                            <span className="rounded-md bg-[#2E3440] border border-[#4C566A] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#88C0D0]">
                              {ESPECIE_OPTIONS.find((e) => e.value === pet.especie)?.label || pet.especie}
                            </span>
                            {pet.porte && (
                              <span className="rounded-md bg-[#434C5E] px-2 py-0.5 text-[10px] font-medium text-[#ECEFF4]">
                                Porte {PORTE_OPTIONS.find((p) => p.value === pet.porte)?.label || pet.porte}
                              </span>
                            )}
                            {pet.peso_kg !== null && (
                              <span className="rounded-md bg-[#2E3440] px-2 py-0.5 text-[10px] font-mono text-[#A3BE8C]">
                                {pet.peso_kg} kg
                              </span>
                            )}
                          </div>

                          {pet.raca && (
                            <p className="text-xs text-[#D8DEE9]/80">
                              Raça: <strong className="text-[#ECEFF4]">{pet.raca}</strong>
                            </p>
                          )}

                          {/* Badges e Alertas de Docilidade / Alergias */}
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {isDocilidadeCritica ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#BF616A]/20 border border-[#BF616A]/60 px-2.5 py-0.5 text-[10px] font-bold text-[#BF616A]">
                                <ShieldAlert className="w-3 h-3" />
                                Atenção: {pet.docilidade === 'morde' ? 'Morde / Reativo' : 'Arisco'}
                              </span>
                            ) : (
                              <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                                  pet.docilidade === 'agitado'
                                    ? 'bg-[#EBCB8B]/15 border-[#EBCB8B]/50 text-[#EBCB8B]'
                                    : 'bg-[#A3BE8C]/15 border-[#A3BE8C]/40 text-[#A3BE8C]'
                                }`}
                              >
                                Temperamento: {DOCILIDADE_OPTIONS.find((d) => d.value === pet.docilidade)?.label}
                              </span>
                            )}

                            {hasAlergia && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#EBCB8B]/20 border border-[#EBCB8B]/60 px-2.5 py-0.5 text-[10px] font-bold text-[#EBCB8B]">
                                <AlertTriangle className="w-3 h-3" />
                                Alergia / Restrição
                              </span>
                            )}
                          </div>

                          {(() => {
                            const notes = parsePetNotes(pet.alergias_observacoes);
                            const resumoTexto = resumoTutorPorPet[pet.id] || '';
                            return (
                              <>
                                {notes.alergiasRestricoes && (
                                  <div className="mt-2 rounded-lg bg-[#EBCB8B]/10 border border-[#EBCB8B]/40 p-2.5 text-xs text-[#EBCB8B]">
                                    <strong className="block text-[10px] uppercase tracking-wider mb-0.5">
                                      Alergias & Restrições:
                                    </strong>
                                    <span className="text-[#ECEFF4]">{notes.alergiasRestricoes}</span>
                                  </div>
                                )}

                                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-[#D8DEE9]">
                                  {notes.perfilManejo && (
                                    <div>
                                      <span className="text-[#88C0D0] font-semibold">Manejo:</span>{' '}
                                      {notes.perfilManejo}
                                      {notes.observacaoManejo ? ` — ${notes.observacaoManejo}` : ''}
                                    </div>
                                  )}
                                  {notes.padraoTosa && (
                                    <div>
                                      <span className="text-[#88C0D0] font-semibold">Padrão de Tosa:</span>{' '}
                                      {notes.padraoTosa}
                                    </div>
                                  )}
                                  {notes.observacaoPelagem && (
                                    <div>
                                      <span className="text-[#88C0D0] font-semibold">Pelagem/Pele:</span>{' '}
                                      {notes.observacaoPelagem}
                                    </div>
                                  )}
                                  {(notes.intervaloRetornoDias || notes.dataRetornoPrevisto) && (
                                    <div className="tabular-nums">
                                      <span className="text-[#A3BE8C] font-semibold">Ciclo de Retorno:</span>{' '}
                                      {notes.intervaloRetornoDias ? `a cada ${notes.intervaloRetornoDias} dias` : ''}
                                      {notes.dataRetornoPrevisto ? ` (previsto: ${notes.dataRetornoPrevisto})` : ''}
                                    </div>
                                  )}
                                  {notes.lembretePreventivo && (
                                    <div className="sm:col-span-2">
                                      <span className="text-[#EBCB8B] font-semibold">Preventivo (Vacina/Vermífugo):</span>{' '}
                                      {notes.lembretePreventivo}
                                    </div>
                                  )}
                                </div>

                                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const linhas = [
                                        `Olá, ${clienteNome}! 🐾 Segue o resumo do banho/tosa de *${pet.nome}*:`,
                                        '',
                                        `• *Comportamento/Manejo:* ${notes.perfilManejo}${notes.observacaoManejo ? ` (${notes.observacaoManejo})` : ''}`,
                                        notes.padraoTosa ? `• *Acabamento/Tosa:* ${notes.padraoTosa}` : null,
                                        notes.observacaoPelagem ? `• *Pelagem/Pele:* ${notes.observacaoPelagem}` : null,
                                        notes.intervaloRetornoDias
                                          ? `• *Próximo banho sugerido:* em ${notes.intervaloRetornoDias} dias${notes.dataRetornoPrevisto ? ` (${notes.dataRetornoPrevisto})` : ''}`
                                          : null,
                                      ].filter((l) => l !== null);
                                      setResumoTutorPorPet((prev) => ({
                                        ...prev,
                                        [pet.id]: linhas.join('\n'),
                                      }));
                                    }}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D99B72] bg-[#FCE9D8] px-3 py-1 text-[11px] font-bold text-[#2E3440] hover:brightness-95 whitespace-nowrap cursor-pointer"
                                  >
                                    <Sparkles className="w-3 h-3 text-[#C25E2E]" />
                                    <span>Gerar Resumo para o Tutor</span>
                                  </button>
                                </div>

                                {resumoTexto && (
                                  <div className="mt-2 rounded-xl border border-[#4C566A] bg-[#242933] p-2.5 space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-[10.5px] font-bold text-[#ECEFF4]">
                                        Resumo pronto para revisão e envio (WhatsApp)
                                      </span>
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          try {
                                            await navigator.clipboard.writeText(resumoTexto);
                                            setCopiadoPetId(pet.id);
                                            setTimeout(() => setCopiadoPetId(null), 2500);
                                          } catch {
                                            // ignore
                                          }
                                        }}
                                        className="inline-flex items-center gap-1 rounded-md border border-[#4C566A] bg-[#2E3440] px-2 py-0.5 text-[10.5px] font-semibold text-[#ECEFF4] hover:bg-[#3B4252] whitespace-nowrap"
                                      >
                                        {copiadoPetId === pet.id ? (
                                          <>
                                            <Check className="w-3 h-3 text-[#A3BE8C]" />
                                            <span>Copiado</span>
                                          </>
                                        ) : (
                                          <>
                                            <Copy className="w-3 h-3" />
                                            <span>Copiar</span>
                                          </>
                                        )}
                                      </button>
                                    </div>
                                    <textarea
                                      rows={4}
                                      value={resumoTexto}
                                      onChange={(e) =>
                                        setResumoTutorPorPet((prev) => ({
                                          ...prev,
                                          [pet.id]: e.target.value,
                                        }))
                                      }
                                      className="w-full rounded-lg border border-[#4C566A] bg-[#2E3440] p-2 text-[11px] text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                                    />
                                  </div>
                                )}
                              </>
                            );
                          })()}
                        </div>

                        <button
                          type="button"
                          disabled={deletingId === pet.id}
                          onClick={() => handleDeletePet(pet.id)}
                          className="rounded-lg border border-[#BF616A]/40 bg-[#BF616A]/10 p-2 text-[#BF616A] hover:bg-[#BF616A] hover:text-[#ECEFF4] transition disabled:opacity-50"
                          title="Excluir pet"
                        >
                          {deletingId === pet.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Formulário de Novo Pet (Revelação Contextual) */}
          {(showNovoPet || (!loading && pets.length === 0)) && (
          <form
            onSubmit={async (e) => {
              await handleCreatePet(e);
              setShowNovoPet(false);
            }}
            className="rounded-2xl border border-[#88C0D0]/50 bg-[#3B4252] p-5 space-y-4"
          >
            <div className="flex items-center gap-2 border-b border-[#4C566A]/40 pb-2.5">
              <Plus className="w-4 h-4 text-[#88C0D0]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#ECEFF4]">
                Cadastrar Novo Pet
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                  Nome do Pet *
                </label>
                <input
                  type="text"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex: Thor, Mel, Luna"
                  className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-2 text-xs text-[#ECEFF4] placeholder-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                  Espécie
                </label>
                <select
                  value={especie}
                  onChange={(e) => setEspecie(e.target.value as EspeciePet)}
                  className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-2 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                >
                  {ESPECIE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                  Raça
                </label>
                <input
                  type="text"
                  value={raca}
                  onChange={(e) => setRaca(e.target.value)}
                  placeholder="Ex: Shih-tzu, SRD, Golden"
                  className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-2 text-xs text-[#ECEFF4] placeholder-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                    Porte
                  </label>
                  <select
                    value={porte}
                    onChange={(e) => setPorte(e.target.value as PortePet)}
                    className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-2.5 py-2 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                  >
                    {PORTE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                    Peso (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={pesoKg}
                    onChange={(e) => setPesoKg(e.target.value)}
                    placeholder="Ex: 8.5"
                    className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-2.5 py-2 text-xs text-[#ECEFF4] font-mono placeholder-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                  Docilidade / Temperamento
                </label>
                <select
                  value={docilidade}
                  onChange={(e) => setDocilidade(e.target.value as DocilidadePet)}
                  className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-2 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                >
                  {DOCILIDADE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                    Perfil de Manejo (Banho/Mesa)
                  </label>
                  <select
                    value={perfilManejo}
                    onChange={(e) => setPerfilManejo(e.target.value)}
                    className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-2 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                  >
                    {PERFIL_MANEJO_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                    Observação Prática de Manejo
                  </label>
                  <input
                    type="text"
                    value={observacaoManejo}
                    onChange={(e) => setObservacaoManejo(e.target.value)}
                    placeholder="Ex: Secar com temperatura morna, evitar soprador direto..."
                    className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-2 text-xs text-[#ECEFF4] placeholder-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                    Padrão de Tosa & Acabamento
                  </label>
                  <input
                    type="text"
                    value={padraoTosa}
                    onChange={(e) => setPadraoTosa(e.target.value)}
                    placeholder="Ex: Lâmina 7F corpo, tesoura rosto, sem perfume, laço..."
                    className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-2 text-xs text-[#ECEFF4] placeholder-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                    Pelagem / Pele na Sessão
                  </label>
                  <input
                    type="text"
                    value={observacaoPelagem}
                    onChange={(e) => setObservacaoPelagem(e.target.value)}
                    placeholder="Ex: Nós atrás das orelhas, pele íntegra..."
                    className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-2 text-xs text-[#ECEFF4] placeholder-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                    Retorno Sugerido (dias)
                  </label>
                  <select
                    value={intervaloRetornoDias}
                    onChange={(e) => setIntervaloRetornoDias(e.target.value)}
                    className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-2 text-xs tabular-nums text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                  >
                    <option value="7">7 dias (semanal)</option>
                    <option value="15">15 dias (quinzenal)</option>
                    <option value="30">30 dias (mensal)</option>
                    <option value="45">45 dias</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                    Data Prevista de Retorno
                  </label>
                  <input
                    type="text"
                    value={dataRetornoPrevisto}
                    onChange={(e) => setDataRetornoPrevisto(e.target.value)}
                    placeholder="DD/MM/AAAA"
                    className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-2 text-xs font-mono tabular-nums text-[#ECEFF4] placeholder-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                    Preventivo (Vacina / Vermífugo)
                  </label>
                  <input
                    type="text"
                    value={lembretePreventivo}
                    onChange={(e) => setLembretePreventivo(e.target.value)}
                    placeholder="Ex: V10 em dia / Vermífugo mar/27"
                    className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-2 text-xs text-[#ECEFF4] placeholder-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                  Alergias, Sensibilidades & Restrições (Alerta)
                </label>
                <textarea
                  rows={2}
                  value={alergiasObservacoes}
                  onChange={(e) => setAlergiasObservacoes(e.target.value)}
                  placeholder="Ex: Alergia a shampoo com perfume, restrição articular/cardíaca..."
                  className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-2 text-xs text-[#ECEFF4] placeholder-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full border border-[#D99B72] bg-gradient-to-r from-[#FCE9D8] to-[#F4D3B8] hover:brightness-[0.98] px-4 py-2.5 text-xs font-bold text-[#2E3440] transition disabled:opacity-50 whitespace-nowrap cursor-pointer shadow-sm"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Salvando...</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Salvar Pet</span>
                  </>
                )}
              </button>
            </div>
          </form>
          )}
        </div>
      </div>
    </div>
  );
}
