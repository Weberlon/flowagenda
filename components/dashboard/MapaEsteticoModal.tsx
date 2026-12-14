'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { createClient } from '@/utils/supabase/client';
import {
  FichaHistoricoItem,
  MarcadorEstetico,
  StatusMarcadorEstetico,
  VistaMapaEstetico,
} from '@/types/niche';
import { AestheticSvgSilhouette } from '@/components/dashboard/MapaEsteticoSvgs';
import {
  X,
  Save,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Trash2,
  Plus,
  Sparkles,
  History,
  Move,
  Grid3X3,
  Undo2,
  ZoomIn,
  ChevronDown,
  ChevronUp,
  Printer,
  Tag,
  Scan,
  Columns2,
} from 'lucide-react';

export interface MapaEsteticoDemoData {
  marcadores?: MarcadorEstetico[];
  historico?: FichaHistoricoItem[];
  observacoesGerais?: string;
}

interface MapaEsteticoModalProps {
  isOpen: boolean;
  onClose: () => void;
  lojistaId: string;
  clienteId: string;
  clienteNome: string;
  demoMode?: boolean;
  demoInitialData?: MapaEsteticoDemoData;
  onDemoSave?: (payload: Required<MapaEsteticoDemoData>) => void;
}

type AbaPrincipal = 'facial' | 'perfil' | 'sobrancelhas' | 'unhas' | 'corporal';
type ModoCorporal = 'corporal_frente' | 'corporal_costas' | 'ambas';

const ABAS: { id: AbaPrincipal; label: string; subtitulo: string }[] = [
  { id: 'facial', label: 'Facial', subtitulo: 'Mapeamento Facial Estético' },
  { id: 'perfil', label: 'Perfil Lateral', subtitulo: 'Mapeamento de Perfil Lateral' },
  { id: 'sobrancelhas', label: 'Sobrancelhas', subtitulo: 'Design de Sobrancelhas & Simetria' },
  { id: 'unhas', label: 'Unhas & Alongamento', subtitulo: 'Mapeamento de Unhas e Alongamento' },
  { id: 'corporal', label: 'Corporal', subtitulo: 'Mapeamento Corporal Completo' },
];

const REGIOES_POR_VISTA: Record<VistaMapaEstetico, readonly string[]> = {
  facial: [
    'Frontal / Testa',
    'Glabela',
    'Região Periorbital',
    'Malar / Zigomático',
    'Sulco Nasolabial',
    'Lábios / Arco do Cupido',
    'Mento / Queixo',
    'Ponto Personalizado',
  ],
  perfil: [
    'Submento / Papada',
    'Linha da Mandíbula',
    'Dorso Nasal / Perfil',
    'Malar & Têmpora',
    'Pescoço / Cervical',
    'Ponto Personalizado',
  ],
  sobrancelhas: [
    'Início / Ponto Zero (Direita)',
    'Ponto Alto / Arqueamento (Direito)',
    'Cauda (Direita)',
    'Início / Ponto Zero (Esquerda)',
    'Ponto Alto / Arqueamento (Esquerda)',
    'Cauda (Esquerda)',
    'Espessura / Alinhamento',
    'Preenchimento / Henna / Brow Lamination',
    'Glabela / Entre-sobrancelhas',
    'Ponto Personalizado',
  ],
  unhas: [
    'Cutícula & Área de Cuticulagem',
    'Lâmina Ungueal / Leito',
    'Ponto de Tensão / Apex',
    'Borda Livre / Formato',
    'Alongamento / Gel ou Fibra',
    'Ponto Personalizado',
  ],
  corporal_frente: [
    'Ombros & Trapézio',
    'Braços & Antebraços',
    'Abdômen & Flancos',
    'Coxas',
    'Culote',
    'Ponto Personalizado',
  ],
  corporal_costas: [
    'Subescapular / Dorso',
    'Lombar',
    'Glúteos',
    'Posterior de Coxa',
    'Panturrilhas & Tornozelos',
    'Ponto Personalizado',
  ],
};

const STATUS_OPCOES: {
  id: StatusMarcadorEstetico;
  label: string;
  badgeClass: string;
}[] = [
  {
    id: 'concluido',
    label: 'Concluído',
    badgeClass: 'border-[#A3BE8C]/50 bg-[#A3BE8C]/12 text-[#A3BE8C]',
  },
  {
    id: 'em_andamento',
    label: 'Em andamento',
    badgeClass: 'border-[#EBCB8B]/50 bg-[#EBCB8B]/12 text-[#EBCB8B]',
  },
  {
    id: 'agendado',
    label: 'Agendado',
    badgeClass: 'border-[#88C0D0]/50 bg-[#88C0D0]/12 text-[#88C0D0]',
  },
];

function inferirRegiaoPorCoordenada(vista: VistaMapaEstetico, x: number, y: number): string {
  if (vista === 'facial') {
    if (y < 30 && x >= 28 && x <= 72) return 'Frontal / Testa';
    if (y >= 30 && y < 40 && x >= 42 && x <= 58) return 'Glabela';
    if (y >= 34 && y < 46 && (x < 42 || x > 58)) return 'Região Periorbital';
    if (y >= 44 && y < 58 && (x < 41 || x > 59)) return 'Malar / Zigomático';
    if (y >= 52 && y < 65 && ((x >= 38 && x < 45) || (x > 55 && x <= 62))) return 'Sulco Nasolabial';
    if (y >= 56 && y < 67 && x >= 41 && x <= 59) return 'Lábios / Arco do Cupido';
    if (y >= 67 && y <= 82 && x >= 34 && x <= 66) return 'Mento / Queixo';
    return 'Ponto Personalizado';
  }

  if (vista === 'perfil') {
    if (y < 52 && x > 70) return 'Dorso Nasal / Perfil';
    if (y >= 38 && y < 56 && x >= 45 && x <= 70) return 'Malar & Têmpora';
    if (y >= 56 && y < 74 && x >= 45 && x <= 68) return 'Linha da Mandíbula';
    if (y >= 68 && y < 80 && x > 62) return 'Submento / Papada';
    if (y >= 72) return 'Pescoço / Cervical';
    return 'Ponto Personalizado';
  }

  if (vista === 'sobrancelhas') {
    if (x >= 44 && x <= 56) return 'Glabela / Entre-sobrancelhas';
    if (x < 44) {
      if (x < 24) return 'Cauda (Direita)';
      if (x < 34) return 'Ponto Alto / Arqueamento (Direito)';
      return 'Início / Ponto Zero (Direita)';
    }
    if (x > 76) return 'Cauda (Esquerda)';
    if (x > 66) return 'Ponto Alto / Arqueamento (Esquerda)';
    return 'Início / Ponto Zero (Esquerda)';
  }

  if (vista === 'unhas') {
    if (y < 28) return 'Borda Livre / Formato';
    if (y < 34) return 'Ponto de Tensão / Apex';
    if (y < 41) return 'Lâmina Ungueal / Leito';
    return 'Cutícula & Área de Cuticulagem';
  }

  if (vista === 'corporal_frente') {
    if (y < 32) return 'Ombros & Trapézio';
    if (y >= 32 && y < 55 && (x < 35 || x > 65)) return 'Braços & Antebraços';
    if (y >= 34 && y < 58) return 'Abdômen & Flancos';
    if (y >= 58) return 'Coxas';
    return 'Ponto Personalizado';
  }

  if (y < 40) return 'Subescapular / Dorso';
  if (y < 50) return 'Lombar';
  if (y < 64) return 'Glúteos';
  if (y < 80) return 'Posterior de Coxa';
  return 'Panturrilhas & Tornozelos';
}

export function MapaEsteticoModal({
  isOpen,
  onClose,
  lojistaId,
  clienteId,
  clienteNome,
  demoMode = false,
  demoInitialData,
  onDemoSave,
}: MapaEsteticoModalProps) {
  const supabase = useMemo(() => createClient(), []);
  const canvasRefs = useRef<Partial<Record<VistaMapaEstetico, HTMLDivElement | null>>>({});
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const dragStateRef = useRef<{
    id: string;
    vista: VistaMapaEstetico;
    startClientX: number;
    startClientY: number;
    moved: boolean;
  } | null>(null);

  const [aba, setAba] = useState<AbaPrincipal>('facial');
  const [modoCorporal, setModoCorporal] = useState<ModoCorporal>('ambas');

  const [marcadores, setMarcadores] = useState<MarcadorEstetico[]>([]);
  const [undoStack, setUndoStack] = useState<MarcadorEstetico[][]>([]);
  const [historico, setHistorico] = useState<FichaHistoricoItem[]>([]);
  const [observacoesGerais, setObservacoesGerais] = useState('');
  const [showNotasHistorico, setShowNotasHistorico] = useState(false);

  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
  const [repositioningMarkerId, setRepositioningMarkerId] = useState<string | null>(null);

  const [showGuides, setShowGuides] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [showCallouts, setShowCallouts] = useState(true);
  const [zoomed, setZoomed] = useState(false);

  // Ponto pendente de inserção ao clicar no canvas
  const [pendingPoint, setPendingPoint] = useState<{
    vista: VistaMapaEstetico;
    x: number;
    y: number;
  } | null>(null);
  const [regiao, setRegiao] = useState<string>('Frontal / Testa');
  const [procedimento, setProcedimento] = useState('');
  const [produtoOuDose, setProdutoOuDose] = useState('');
  const [statusNovo, setStatusNovo] = useState<StatusMarcadorEstetico>('concluido');
  const [observacao, setObservacao] = useState('');

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const vistasVisiveis: VistaMapaEstetico[] = useMemo(() => {
    if (aba !== 'corporal') return [aba];
    if (modoCorporal === 'ambas') return ['corporal_frente', 'corporal_costas'];
    return [modoCorporal];
  }, [aba, modoCorporal]);

  const vistaPadraoParaNovoPonto: VistaMapaEstetico =
    aba === 'corporal'
      ? modoCorporal === 'corporal_costas'
        ? 'corporal_costas'
        : 'corporal_frente'
      : aba;

  const commitMarcadores = useCallback((updater: (prev: MarcadorEstetico[]) => MarcadorEstetico[]) => {
    setMarcadores((prev) => {
      setUndoStack((stack) => [...stack.slice(-14), prev]);
      return updater(prev);
    });
  }, []);

  const handleUndo = () => {
    setUndoStack((stack) => {
      if (stack.length === 0) return stack;
      const previous = stack[stack.length - 1];
      setMarcadores(previous);
      return stack.slice(0, -1);
    });
  };

  const handleClearVista = () => {
    const temNaVista = marcadores.some((m) => vistasVisiveis.includes(m.vista));
    if (!temNaVista) return;
    commitMarcadores((prev) => prev.filter((m) => !vistasVisiveis.includes(m.vista)));
    setSelectedMarkerId(null);
    setPendingPoint(null);
    setRepositioningMarkerId(null);
  };

  const selectAndFocusMarker = useCallback((markerId: string) => {
    setSelectedMarkerId(markerId);
    setPendingPoint(null);
    setRepositioningMarkerId(null);
    setTimeout(() => {
      itemRefs.current[markerId]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 40);
  }, []);

  const loadFicha = useCallback(async () => {
    if (demoMode) {
      setErrorMessage(null);
      const iniciais = Array.isArray(demoInitialData?.marcadores)
        ? demoInitialData.marcadores
        : [];
      setMarcadores(iniciais);
      setUndoStack([]);
      setHistorico(Array.isArray(demoInitialData?.historico) ? demoInitialData.historico : []);
      setObservacoesGerais(demoInitialData?.observacoesGerais || '');
      setSelectedMarkerId(null);
      setLoading(false);
      return;
    }

    if (!lojistaId || !clienteId) return;
    setLoading(true);
    setErrorMessage(null);

    try {
      const { data, error } = await supabase
        .from('fichas_clinicas')
        .select('*')
        .eq('lojista_id', lojistaId)
        .eq('cliente_id', clienteId)
        .eq('tipo_ficha', 'mapa_estetico')
        .maybeSingle();

      if (error) {
        setErrorMessage(`Erro ao carregar mapa estético: ${error.message}`);
        return;
      }

      if (data) {
        const dadosJson = (data.dados_json || {}) as {
          marcadores?: MarcadorEstetico[];
          historico?: FichaHistoricoItem[];
        };
        setMarcadores(dadosJson.marcadores || []);
        setUndoStack([]);
        setHistorico(Array.isArray(dadosJson.historico) ? dadosJson.historico : []);
        setObservacoesGerais(data.observacoes_gerais || '');
        setSelectedMarkerId(null);
      } else {
        setMarcadores([]);
        setUndoStack([]);
        setHistorico([]);
        setObservacoesGerais('');
        setSelectedMarkerId(null);
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao carregar mapa estético.');
    } finally {
      setLoading(false);
    }
  }, [supabase, lojistaId, clienteId, demoMode, demoInitialData]);

  useEffect(() => {
    if (isOpen) {
      setSuccessMessage(null);
      setPendingPoint(null);
      setRepositioningMarkerId(null);
      loadFicha();
    }
  }, [isOpen, loadFicha]);

  const computePercentCoords = (vistaAlvo: VistaMapaEstetico, clientX: number, clientY: number) => {
    const rect = canvasRefs.current[vistaAlvo]?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    const x = Math.round(((clientX - rect.left) / rect.width) * 1000) / 10;
    const y = Math.round(((clientY - rect.top) / rect.height) * 1000) / 10;
    return {
      x: Math.max(2, Math.min(98, x)),
      y: Math.max(2, Math.min(98, y)),
    };
  };

  const handleCanvasClick = (vistaAlvo: VistaMapaEstetico, e: React.MouseEvent<HTMLDivElement>) => {
    const coords = computePercentCoords(vistaAlvo, e.clientX, e.clientY);
    if (!coords) return;

    if (repositioningMarkerId) {
      const regiaoSugerida = inferirRegiaoPorCoordenada(vistaAlvo, coords.x, coords.y);
      commitMarcadores((prev) =>
        prev.map((m) =>
          m.id === repositioningMarkerId
            ? {
                ...m,
                vista: vistaAlvo,
                x: coords.x,
                y: coords.y,
                regiao: m.regiao && m.regiao !== 'Ponto Personalizado' ? m.regiao : regiaoSugerida,
              }
            : m
        )
      );
      selectAndFocusMarker(repositioningMarkerId);
      return;
    }

    setPendingPoint({ vista: vistaAlvo, x: coords.x, y: coords.y });
    setRegiao(inferirRegiaoPorCoordenada(vistaAlvo, coords.x, coords.y));
    setSelectedMarkerId(null);
  };

  const handleMarkerPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    markerId: string,
    vistaAlvo: VistaMapaEstetico
  ) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      id: markerId,
      vista: vistaAlvo,
      startClientX: e.clientX,
      startClientY: e.clientY,
      moved: false,
    };
  };

  const handleMarkerPointerMove = (e: React.PointerEvent<HTMLButtonElement>, markerId: string) => {
    const drag = dragStateRef.current;
    if (!drag || drag.id !== markerId) return;

    const dx = Math.abs(e.clientX - drag.startClientX);
    const dy = Math.abs(e.clientY - drag.startClientY);
    if (!drag.moved && dx + dy < 4) return;

    if (!drag.moved) {
      setUndoStack((stack) => [...stack.slice(-14), marcadores]);
    }
    drag.moved = true;
    const coords = computePercentCoords(drag.vista, e.clientX, e.clientY);
    if (!coords) return;

    setMarcadores((prev) =>
      prev.map((m) => (m.id === markerId ? { ...m, x: coords.x, y: coords.y } : m))
    );
  };

  const handleMarkerPointerUp = (e: React.PointerEvent<HTMLButtonElement>, markerId: string) => {
    e.stopPropagation();
    const drag = dragStateRef.current;
    dragStateRef.current = null;

    if (!drag || !drag.moved) {
      if (selectedMarkerId === markerId) {
        setSelectedMarkerId(null);
      } else {
        selectAndFocusMarker(markerId);
      }
    } else {
      selectAndFocusMarker(markerId);
    }
  };

  const handleAddMarker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingPoint || !procedimento.trim()) return;

    const novoMarcador: MarcadorEstetico = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
      vista: pendingPoint.vista,
      x: pendingPoint.x,
      y: pendingPoint.y,
      regiao: regiao.trim() || 'Ponto Personalizado',
      procedimento: procedimento.trim(),
      produtoOuDose: produtoOuDose.trim() || undefined,
      status: statusNovo,
      observacao: observacao.trim() || undefined,
      dataRegistro: new Date().toLocaleDateString('pt-BR'),
    };

    commitMarcadores((prev) => [...prev, novoMarcador]);
    selectAndFocusMarker(novoMarcador.id);
    setPendingPoint(null);
    setProcedimento('');
    setProdutoOuDose('');
    setObservacao('');
  };

  const handleUpdateMarker = (
    markerId: string,
    field: 'regiao' | 'procedimento' | 'produtoOuDose' | 'observacao' | 'status',
    value: string
  ) => {
    setMarcadores((prev) =>
      prev.map((m) => (m.id === markerId ? { ...m, [field]: value } : m))
    );
  };

  const handleRemoveMarker = (id: string) => {
    commitMarcadores((prev) => prev.filter((m) => m.id !== id));
    if (selectedMarkerId === id) setSelectedMarkerId(null);
    if (repositioningMarkerId === id) setRepositioningMarkerId(null);
  };

  const handleStartNewCenterPoint = () => {
    setPendingPoint({ vista: vistaPadraoParaNovoPonto, x: 50, y: 50 });
    setRegiao(inferirRegiaoPorCoordenada(vistaPadraoParaNovoPonto, 50, 50));
    setSelectedMarkerId(null);
    setRepositioningMarkerId(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const novaEntradaHistorico: FichaHistoricoItem = {
        id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
        data: new Date().toLocaleString('pt-BR'),
        resumo: `Mapa estético atualizado (${marcadores.length} ${marcadores.length === 1 ? 'ponto' : 'pontos'})`,
      };
      const proximoHistorico = [novaEntradaHistorico, ...historico].slice(0, 20);

      if (demoMode) {
        onDemoSave?.({
          marcadores,
          historico: proximoHistorico,
          observacoesGerais: observacoesGerais.trim(),
        });
        setHistorico(proximoHistorico);
        setSuccessMessage('Mapa estético salvo apenas na simulação (Modo Demo).');
        setTimeout(() => setSuccessMessage(null), 3500);
        return;
      }

      const { error } = await supabase
        .from('fichas_clinicas')
        .upsert(
          {
            lojista_id: lojistaId,
            cliente_id: clienteId,
            tipo_ficha: 'mapa_estetico',
            dados_json: { marcadores, historico: proximoHistorico },
            observacoes_gerais: observacoesGerais.trim() || null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'lojista_id,cliente_id,tipo_ficha' }
        );

      if (error) {
        setErrorMessage(`Erro ao salvar mapa estético: ${error.message}`);
        return;
      }

      setHistorico(proximoHistorico);
      setSuccessMessage('Mapa estético salvo no prontuário com sucesso!');
      setTimeout(() => setSuccessMessage(null), 3500);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Falha ao salvar mapa estético.');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const abaAtual = ABAS.find((a) => a.id === aba) ?? ABAS[0];
  const marcadoresDaAba = marcadores.filter((m) => vistasVisiveis.includes(m.vista));
  const indexGlobalPorId = new Map<string, number>();
  marcadoresDaAba.forEach((m, idx) => indexGlobalPorId.set(m.id, idx + 1));

  const renderSingleCanvas = (vistaAlvo: VistaMapaEstetico, compactDual: boolean) => {
    const listaVista = marcadores.filter((m) => m.vista === vistaAlvo);
    return (
      <div className="flex flex-col items-center w-full">
        {compactDual && (
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#81A1C1] mb-1">
            {vistaAlvo === 'corporal_frente' ? 'Vista Anterior' : 'Vista Posterior'}
          </span>
        )}
        <div
          ref={(el) => {
            canvasRefs.current[vistaAlvo] = el;
          }}
          onClick={(e) => handleCanvasClick(vistaAlvo, e)}
          style={{ transform: zoomed && !compactDual ? 'scale(1.16)' : 'scale(1)' }}
          className={`relative w-full ${
            compactDual ? 'max-w-[245px]' : 'max-w-[375px]'
          } aspect-[3/4] rounded-xl flex items-center justify-center touch-none transition-transform origin-center ${
            repositioningMarkerId ? 'cursor-move' : 'cursor-crosshair'
          }`}
          title="Clique para adicionar um marcador neste ponto"
        >
          <AestheticSvgSilhouette vista={vistaAlvo} showGuides={showGuides} showGrid={showGrid} />

          {/* Marcadores numerados + Legendas com linha tracejada */}
          {listaVista.map((m) => {
            const num = indexGlobalPorId.get(m.id) ?? 1;
            const isSel = selectedMarkerId === m.id;
            const isRepositioning = repositioningMarkerId === m.id;
            const labelText = m.regiao || m.procedimento;
            const openLeft = m.x > 55;

            return (
              <React.Fragment key={m.id}>
                <button
                  type="button"
                  onPointerDown={(ev) => handleMarkerPointerDown(ev, m.id, vistaAlvo)}
                  onPointerMove={(ev) => handleMarkerPointerMove(ev, m.id)}
                  onPointerUp={(ev) => handleMarkerPointerUp(ev, m.id)}
                  onClick={(ev) => ev.stopPropagation()}
                  style={{ left: `${m.x}%`, top: `${m.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 h-6 w-6 rounded-full text-[11px] font-black tabular-nums flex items-center justify-center shadow-lg transition-transform select-none ${
                    isRepositioning
                      ? 'bg-[#EBCB8B] border-2 border-[#ECEFF4] text-[#242933] scale-125 animate-pulse z-30'
                      : isSel
                        ? 'bg-[#88C0D0] border-2 border-[#ECEFF4] text-[#242933] scale-125 ring-4 ring-[#88C0D0]/30 z-25'
                        : 'bg-[#B48EAD] border border-[#2E3440] text-[#ECEFF4] ring-4 ring-[#B48EAD]/25 outline-1 outline-dashed outline-offset-2 outline-[#B48EAD]/65 hover:scale-110 z-15'
                  }`}
                  title={`#${num} ${labelText}`}
                >
                  {num}
                </button>

                {(showCallouts || isSel) && labelText && (
                  <div
                    style={{
                      left: openLeft ? `calc(${m.x}% - 15px)` : `calc(${m.x}% + 15px)`,
                      top: `${m.y}%`,
                    }}
                    className={`absolute -translate-y-1/2 ${
                      isSel ? 'flex z-25' : 'hidden sm:flex z-15'
                    } items-center pointer-events-none ${
                      openLeft ? '-translate-x-full flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    <span className="w-3.5 border-t border-dashed border-[#81A1C1]/70 shrink-0" />
                    <button
                      type="button"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        selectAndFocusMarker(m.id);
                      }}
                      className={`pointer-events-auto max-w-[126px] truncate rounded-md border px-2 py-0.5 text-[9.5px] font-semibold shadow-md transition ${
                        isSel
                          ? 'border-[#88C0D0] bg-[#3B4252] text-[#88C0D0]'
                          : 'border-[#4C566A] bg-[#2E3440]/95 text-[#ECEFF4] hover:border-[#88C0D0]/70'
                      }`}
                      title={`${num}. ${labelText} — Clique para editar`}
                    >
                      {labelText}
                    </button>
                  </div>
                )}
              </React.Fragment>
            );
          })}

          {pendingPoint && pendingPoint.vista === vistaAlvo && (
            <span
              style={{ left: `${pendingPoint.x}%`, top: `${pendingPoint.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-[#EBCB8B] border-2 border-[#ECEFF4] text-[#242933] text-[10px] font-black flex items-center justify-center animate-pulse z-30 pointer-events-none"
            >
              +
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-[1220px] rounded-2xl border border-[#D99B72]/45 bg-gradient-to-b from-[#2E3440] to-[#262C37] text-[#ECEFF4] shadow-2xl overflow-hidden my-auto">
        {/* Top Bar estilo FlowAgenda */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#D99B72]/30 bg-[#3B4252] gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-8 w-8 rounded-lg bg-[#FCE9D8]/15 border border-[#D99B72]/40 flex items-center justify-center text-[#F4D3B8] shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div
                className="text-xs sm:text-sm font-bold text-[#ECEFF4] truncate"
                style={{ fontFamily: "'Fraunces', Georgia, serif" }}
              >
                FlowAgenda • {abaAtual.subtitulo}
              </div>
              <div className="text-[11px] text-[#D8DEE9]/65 truncate">
                Prontuário de Estética &gt; {abaAtual.label}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#A3BE8C]/40 bg-[#A3BE8C]/12 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-[11px] font-semibold text-[#A3BE8C]">
              ✓ {demoMode ? 'Demo' : 'Ativo'}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#D8DEE9]/70 hover:bg-[#3B4252] hover:text-[#ECEFF4] transition print:hidden"
              aria-label="Fechar modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Abas de Mapeamento */}
        <div className="flex flex-wrap items-center gap-1.5 px-4 sm:px-5 py-2.5 border-b border-[#4C566A]/60 bg-[#2E3440] print:hidden">
          {ABAS.map((item) => {
            const isActive = aba === item.id;
            const count =
              item.id === 'corporal'
                ? marcadores.filter(
                    (m) => m.vista === 'corporal_frente' || m.vista === 'corporal_costas'
                  ).length
                : marcadores.filter((m) => m.vista === item.id).length;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setAba(item.id);
                  setPendingPoint(null);
                  setRepositioningMarkerId(null);
                  setSelectedMarkerId(null);
                }}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? 'border-[#88C0D0] bg-[#3B4252] text-[#88C0D0]'
                    : 'border-[#4C566A]/60 bg-[#242933] text-[#D8DEE9]/80 hover:bg-[#3B4252] hover:text-[#ECEFF4]'
                }`}
              >
                <span>{item.label}</span>
                {count > 0 && (
                  <span className="rounded-full bg-[#242933] px-1.5 py-0.5 text-[10px] font-mono tabular-nums text-[#B48EAD]">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="p-3 sm:p-5 space-y-3 bg-[#242933] max-h-[82vh] overflow-y-auto print:max-h-none print:overflow-visible">
          {errorMessage && (
            <div className="rounded-xl border border-[#BF616A]/60 bg-[#BF616A]/15 p-3 text-xs text-[#ECEFF4] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#BF616A] shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="rounded-xl border border-[#A3BE8C]/60 bg-[#A3BE8C]/15 p-3 text-xs text-[#A3BE8C] flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-xs text-[#88C0D0]">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Carregando prontuário estético...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              {/* Coluna Esquerda: Canvas Profissional com Toolbar Flutuante */}
              <div className="lg:col-span-7 rounded-2xl border border-[#4C566A] bg-[#2E3440] flex flex-col justify-between overflow-hidden">
                {/* Cabeçalho interno do Canvas */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[#4C566A]/50">
                  <span className="text-sm font-bold text-[#ECEFF4]">{abaAtual.subtitulo}</span>
                  <span className="text-xs text-[#D8DEE9]/80">
                    Paciente: <strong className="text-[#ECEFF4]">{clienteNome}</strong>
                  </span>
                </div>

                {/* Área do Desenho + Toolbar Responsiva */}
                <div className="relative flex-1 min-h-[380px] sm:min-h-[490px] flex flex-col sm:flex-row items-center justify-center gap-3 p-3 overflow-hidden">
                  {/* Toolbar: Barra horizontal no mobile, flutuante vertical no desktop */}
                  <div className="relative sm:absolute sm:top-3 sm:left-3 z-30 w-full sm:w-36 rounded-xl border border-[#4C566A] bg-[#242933]/92 backdrop-blur-xs p-1.5 flex flex-wrap sm:flex-col gap-1 shadow-xl print:hidden">
                    {aba === 'corporal' && (
                      <div className="flex flex-wrap sm:flex-col gap-1 pb-1 sm:mb-1 border-b sm:border-b border-[#4C566A]/60 w-full">
                        <button
                          type="button"
                          onClick={() => setModoCorporal('corporal_frente')}
                          className={`w-auto sm:w-full flex items-center gap-2 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                            modoCorporal === 'corporal_frente'
                              ? 'bg-[#3B4252] text-[#ECEFF4]'
                              : 'text-[#D8DEE9]/75 hover:bg-[#3B4252]/60'
                          }`}
                        >
                          <Scan className="w-3 h-3" />
                          <span>Vista Anterior</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setModoCorporal('corporal_costas')}
                          className={`w-auto sm:w-full flex items-center gap-2 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                            modoCorporal === 'corporal_costas'
                              ? 'bg-[#3B4252] text-[#ECEFF4]'
                              : 'text-[#D8DEE9]/75 hover:bg-[#3B4252]/60'
                          }`}
                        >
                          <Scan className="w-3 h-3" />
                          <span>Vista Posterior</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setModoCorporal('ambas')}
                          className={`w-auto sm:w-full flex items-center gap-2 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                            modoCorporal === 'ambas'
                              ? 'bg-[#3B4252] text-[#88C0D0]'
                              : 'text-[#D8DEE9]/75 hover:bg-[#3B4252]/60'
                          }`}
                        >
                          <Columns2 className="w-3 h-3" />
                          <span>Ambas Vistas</span>
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowGuides((p) => !p)}
                      className={`w-auto sm:w-full flex items-center gap-2 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                        showGuides
                          ? 'bg-[#3B4252] text-[#ECEFF4]'
                          : 'text-[#D8DEE9]/70 hover:bg-[#3B4252]/60'
                      }`}
                    >
                      <Scan className="w-3 h-3 text-[#88C0D0]" />
                      <span>Zonas</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowCallouts((p) => !p)}
                      className={`w-auto sm:w-full flex items-center gap-2 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                        showCallouts
                          ? 'bg-[#3B4252] text-[#ECEFF4]'
                          : 'text-[#D8DEE9]/70 hover:bg-[#3B4252]/60'
                      }`}
                    >
                      <Tag className="w-3 h-3 text-[#B48EAD]" />
                      <span>Legendas</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setZoomed((p) => !p)}
                      className={`w-auto sm:w-full flex items-center gap-2 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                        zoomed
                          ? 'bg-[#3B4252] text-[#88C0D0]'
                          : 'text-[#D8DEE9]/70 hover:bg-[#3B4252]/60'
                      }`}
                    >
                      <ZoomIn className="w-3 h-3" />
                      <span>{zoomed ? 'Zoom 125%' : 'Zoom 100%'}</span>
                    </button>

                    <div className="flex flex-wrap sm:flex-col gap-1 sm:pt-1 sm:border-t sm:border-[#4C566A]/60 sm:w-full">
                      <button
                        type="button"
                        onClick={handleUndo}
                        disabled={undoStack.length === 0}
                        className="w-auto sm:w-full flex items-center gap-2 rounded-lg px-2 py-1 text-[11px] font-medium text-[#D8DEE9]/80 hover:bg-[#3B4252]/60 transition disabled:opacity-35"
                      >
                        <Undo2 className="w-3 h-3" />
                        <span>Desfazer</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleClearVista}
                        disabled={marcadoresDaAba.length === 0}
                        className="w-auto sm:w-full flex items-center gap-2 rounded-lg px-2 py-1 text-[11px] font-medium text-[#D8DEE9]/80 hover:bg-[#BF616A]/20 hover:text-[#BF616A] transition disabled:opacity-35"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Limpar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowGrid((p) => !p)}
                        className={`w-auto sm:w-full flex items-center gap-2 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                          showGrid
                            ? 'bg-[#3B4252] text-[#88C0D0]'
                            : 'text-[#D8DEE9]/70 hover:bg-[#3B4252]/60'
                        }`}
                      >
                        <Grid3X3 className="w-3 h-3" />
                        <span>Grade Simétrica</span>
                      </button>
                    </div>
                  </div>

                  {/* Renderização de 1 vista ou 2 vistas (empilhadas no mobile, lado a lado no desktop) */}
                  <div
                    className={`w-full flex items-center justify-center pl-0 sm:pl-24 ${
                      vistasVisiveis.length === 2 ? 'grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-2' : ''
                    }`}
                  >
                    {vistasVisiveis.map((v) => (
                      <React.Fragment key={v}>
                        {renderSingleCanvas(v, vistasVisiveis.length === 2)}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {/* Rodapé orientativo do Canvas */}
                <div className="px-4 py-2.5 border-t border-[#4C566A]/50 text-center text-[11px] text-[#D8DEE9]/75">
                  {repositioningMarkerId
                    ? `Clique na nova posição do desenho para reposicionar o ponto #${
                        indexGlobalPorId.get(repositioningMarkerId) ?? 1
                      }.`
                    : '✓ Clique em qualquer região ou legenda para adicionar ou editar • Arraste para ajustar'}
                </div>
              </div>

              {/* Coluna Direita: Lista Sincronizada + Botões Finais */}
              <div className="lg:col-span-5 rounded-2xl border border-[#4C566A] bg-[#2E3440] p-4 flex flex-col justify-between gap-3">
                <div className="space-y-3">
                  {/* Cabeçalho da Lista */}
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#4C566A]/50">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#D8DEE9] tabular-nums">
                      Pontos de Aplicação ({marcadoresDaAba.length} registrados)
                    </h3>
                    <button
                      type="button"
                      onClick={handleStartNewCenterPoint}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#4C566A] bg-[#3B4252] hover:bg-[#434C5E] px-2.5 py-1 text-[11px] font-semibold text-[#ECEFF4] transition"
                    >
                      <Plus className="w-3 h-3 text-[#88C0D0]" />
                      <span>Novo Ponto</span>
                    </button>
                  </div>

                  {/* Formulário inline quando um novo ponto é clicado */}
                  {pendingPoint && (
                    <form
                      onSubmit={handleAddMarker}
                      className="rounded-xl border border-[#EBCB8B]/60 bg-[#3B4252] p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#EBCB8B] flex items-center gap-1.5 tabular-nums">
                          <MapPin className="w-3.5 h-3.5" />
                          Novo Ponto ({pendingPoint.x}%, {pendingPoint.y}%)
                        </span>
                        <button
                          type="button"
                          onClick={() => setPendingPoint(null)}
                          className="text-[11px] text-[#D8DEE9]/70 hover:text-[#ECEFF4]"
                        >
                          Cancelar
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10.5px] font-semibold text-[#D8DEE9] block mb-1">
                            Região / Zona
                          </label>
                          <select
                            value={regiao}
                            onChange={(e) => setRegiao(e.target.value)}
                            className="w-full rounded-lg border border-[#4C566A] bg-[#242933] px-2.5 py-1.5 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                          >
                            {REGIOES_POR_VISTA[pendingPoint.vista].map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-[10.5px] font-semibold text-[#D8DEE9] block mb-1">
                            Técnica / Procedimento *
                          </label>
                          <input
                            type="text"
                            required
                            autoFocus
                            value={procedimento}
                            onChange={(e) => setProcedimento(e.target.value)}
                            placeholder="Ex: Toxina, Henna, Fibra..."
                            className="w-full rounded-lg border border-[#4C566A] bg-[#242933] px-2.5 py-1.5 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10.5px] font-semibold text-[#D8DEE9] block mb-1">
                            Medida / Formato / Produto
                          </label>
                          <input
                            type="text"
                            value={produtoOuDose}
                            onChange={(e) => setProdutoOuDose(e.target.value)}
                            placeholder="Ex: 8 UI, Amendoado, 1,0 ml"
                            className="w-full rounded-lg border border-[#4C566A] bg-[#242933] px-2.5 py-1.5 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="text-[10.5px] font-semibold text-[#D8DEE9] block mb-1">
                            Status
                          </label>
                          <select
                            value={statusNovo}
                            onChange={(e) => setStatusNovo(e.target.value as StatusMarcadorEstetico)}
                            className="w-full rounded-lg border border-[#4C566A] bg-[#242933] px-2.5 py-1.5 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                          >
                            {STATUS_OPCOES.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={observacao}
                        onChange={(e) => setObservacao(e.target.value)}
                        placeholder="Observações da sessão..."
                        className="w-full rounded-lg border border-[#4C566A] bg-[#242933] px-2.5 py-1.5 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                      />

                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#A3BE8C] hover:bg-[#A3BE8C]/90 px-3.5 py-1.5 text-xs font-bold text-[#242933] transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Adicionar Ponto</span>
                      </button>
                    </form>
                  )}

                  {/* Cards Accordion Sincronizados */}
                  {marcadoresDaAba.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#4C566A] bg-[#242933]/60 p-6 text-center text-xs text-[#D8DEE9]/65">
                      Nenhum ponto marcado nesta vista ainda. Clique no desenho ao lado ou em &quot;+ Novo Ponto&quot;.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                      {marcadoresDaAba.map((m, idx) => {
                        const isSel = selectedMarkerId === m.id;
                        const statusInfo =
                          STATUS_OPCOES.find((s) => s.id === (m.status || 'concluido')) ??
                          STATUS_OPCOES[0];
                        const regioesCard = REGIOES_POR_VISTA[m.vista];

                        return (
                          <div
                            key={m.id}
                            ref={(el) => {
                              itemRefs.current[m.id] = el;
                            }}
                            className={`rounded-xl border transition ${
                              isSel
                                ? 'border-[#88C0D0] bg-[#3B4252]'
                                : 'border-[#4C566A]/80 bg-[#3B4252]/55 hover:bg-[#3B4252]'
                            }`}
                          >
                            <div
                              onClick={() =>
                                isSel ? setSelectedMarkerId(null) : selectAndFocusMarker(m.id)
                              }
                              className="p-3 cursor-pointer flex items-start justify-between gap-2"
                            >
                              <div className="flex items-start gap-2.5 min-w-0">
                                <span
                                  className={`h-5 w-5 rounded-full text-[10px] font-bold tabular-nums flex items-center justify-center shrink-0 mt-0.5 border ${
                                    isSel
                                      ? 'bg-[#88C0D0] border-[#88C0D0] text-[#242933]'
                                      : 'bg-[#242933] border-[#81A1C1]/50 text-[#D8DEE9]'
                                  }`}
                                >
                                  {idx + 1}
                                </span>
                                <div className="min-w-0 space-y-0.5">
                                  <div className="text-xs font-bold text-[#ECEFF4] truncate">
                                    {m.regiao || 'Ponto Personalizado'}
                                  </div>
                                  <div className="text-[11px] text-[#D8DEE9]/90 truncate">
                                    {m.procedimento}
                                    {m.produtoOuDose ? ` (${m.produtoOuDose})` : ''}
                                  </div>
                                  {m.observacao && (
                                    <div className="text-[10.5px] text-[#D8DEE9]/60 truncate">
                                      {m.observacao}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="flex flex-col items-end gap-1.5 shrink-0">
                                {isSel ? (
                                  <ChevronUp className="w-3.5 h-3.5 text-[#88C0D0]" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5 text-[#D8DEE9]/60" />
                                )}
                                <span
                                  className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${statusInfo.badgeClass}`}
                                >
                                  {statusInfo.label}
                                </span>
                              </div>
                            </div>

                            {/* Área de Registro Sincronizada */}
                            {isSel && (
                              <div className="px-3 pb-3 pt-2.5 border-t border-[#4C566A]/60 bg-[#242933]/55 space-y-2">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  <div>
                                    <label className="text-[10px] font-semibold text-[#D8DEE9]/75 block mb-1">
                                      Título / Região
                                    </label>
                                    <select
                                      value={
                                        m.regiao && regioesCard.includes(m.regiao)
                                          ? m.regiao
                                          : 'Ponto Personalizado'
                                      }
                                      onChange={(e) =>
                                        handleUpdateMarker(m.id, 'regiao', e.target.value)
                                      }
                                      className="w-full rounded-lg border border-[#4C566A] bg-[#242933] px-2.5 py-1.5 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                                    >
                                      {regioesCard.map((r) => (
                                        <option key={r} value={r}>
                                          {r}
                                        </option>
                                      ))}
                                    </select>
                                  </div>

                                  <div>
                                    <label className="text-[10px] font-semibold text-[#D8DEE9]/75 block mb-1">
                                      Técnica / Procedimento
                                    </label>
                                    <input
                                      type="text"
                                      value={m.procedimento}
                                      onChange={(e) =>
                                        handleUpdateMarker(m.id, 'procedimento', e.target.value)
                                      }
                                      className="w-full rounded-lg border border-[#4C566A] bg-[#242933] px-2.5 py-1.5 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  <div>
                                    <label className="text-[10px] font-semibold text-[#D8DEE9]/75 block mb-1">
                                      Medida / Formato / Produto
                                    </label>
                                    <input
                                      type="text"
                                      value={m.produtoOuDose || ''}
                                      onChange={(e) =>
                                        handleUpdateMarker(m.id, 'produtoOuDose', e.target.value)
                                      }
                                      className="w-full rounded-lg border border-[#4C566A] bg-[#242933] px-2.5 py-1.5 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                                    />
                                  </div>

                                  <div>
                                    <label className="text-[10px] font-semibold text-[#D8DEE9]/75 block mb-1">
                                      Status
                                    </label>
                                    <select
                                      value={m.status || 'concluido'}
                                      onChange={(e) =>
                                        handleUpdateMarker(m.id, 'status', e.target.value)
                                      }
                                      className="w-full rounded-lg border border-[#4C566A] bg-[#242933] px-2.5 py-1.5 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                                    >
                                      {STATUS_OPCOES.map((s) => (
                                        <option key={s.id} value={s.id}>
                                          {s.label}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                </div>

                                <div>
                                  <label className="text-[10px] font-semibold text-[#D8DEE9]/75 block mb-1">
                                    Observações
                                  </label>
                                  <input
                                    type="text"
                                    value={m.observacao || ''}
                                    onChange={(e) =>
                                      handleUpdateMarker(m.id, 'observacao', e.target.value)
                                    }
                                    className="w-full rounded-lg border border-[#4C566A] bg-[#242933] px-2.5 py-1.5 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                                  />
                                </div>

                                <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                                  <span className="text-[10px] font-mono text-[#81A1C1] tabular-nums">
                                    ({m.x}%, {m.y}%) • {m.dataRegistro}
                                  </span>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setRepositioningMarkerId((prev) =>
                                          prev === m.id ? null : m.id
                                        )
                                      }
                                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10.5px] font-semibold transition ${
                                        repositioningMarkerId === m.id
                                          ? 'border-[#EBCB8B] bg-[#EBCB8B]/20 text-[#EBCB8B]'
                                          : 'border-[#4C566A] bg-[#242933] text-[#ECEFF4] hover:bg-[#434C5E]'
                                      }`}
                                    >
                                      <Move className="w-3 h-3" />
                                      <span>
                                        {repositioningMarkerId === m.id
                                          ? 'Clique no desenho...'
                                          : 'Reposicionar'}
                                      </span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveMarker(m.id)}
                                      className="inline-flex items-center gap-1 rounded-lg border border-[#BF616A]/50 bg-[#BF616A]/15 px-2 py-1 text-[10.5px] font-semibold text-[#BF616A] hover:bg-[#BF616A]/25 transition"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                      <span>Remover</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Acordeão discreto de Observações Gerais e Histórico */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setShowNotasHistorico((p) => !p)}
                      className="w-full flex items-center justify-between rounded-xl border border-[#4C566A]/60 bg-[#242933]/60 px-3 py-2 text-[11px] font-semibold text-[#D8DEE9]/85 hover:bg-[#3B4252] transition"
                    >
                      <span className="flex items-center gap-1.5">
                        <History className="w-3.5 h-3.5 text-[#B48EAD]" />
                        Observações Gerais &amp; Histórico ({historico.length})
                      </span>
                      {showNotasHistorico ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {showNotasHistorico && (
                      <div className="mt-2 space-y-2 rounded-xl border border-[#4C566A]/60 bg-[#242933]/70 p-3">
                        <textarea
                          rows={2}
                          value={observacoesGerais}
                          onChange={(e) => setObservacoesGerais(e.target.value)}
                          placeholder="Anamnese estética, sensibilidades, metas do protocolo..."
                          className="w-full rounded-lg border border-[#4C566A] bg-[#2E3440] p-2 text-xs text-[#ECEFF4] placeholder-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
                        />
                        {historico.length > 0 && (
                          <div className="space-y-1 max-h-20 overflow-y-auto pr-1">
                            {historico.map((h) => (
                              <div
                                key={h.id}
                                className="flex items-center justify-between gap-2 text-[10.5px] rounded bg-[#2E3440] px-2.5 py-1 text-[#D8DEE9]"
                              >
                                <span className="truncate">{h.resumo}</span>
                                <span className="font-mono text-[9.5px] text-[#81A1C1] shrink-0 tabular-nums">
                                  {h.data}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Rodapé do Painel Direito (fiel aos modelos) */}
                <div className="pt-2 border-t border-[#4C566A]/50 space-y-2.5">
                  <div className="text-[11px] text-[#D8DEE9]/80 tabular-nums">
                    <strong className="text-[#ECEFF4]">Total:</strong> {marcadoresDaAba.length}{' '}
                    {marcadoresDaAba.length === 1 ? 'ponto nesta vista' : 'pontos nesta vista'} •{' '}
                    {marcadores.length} no prontuário completo
                  </div>
                  <div className="flex items-center gap-2.5 print:hidden">
                    <button
                      type="button"
                      disabled={saving || loading}
                      onClick={handleSave}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#A3BE8C] hover:bg-[#A3BE8C]/90 px-4 py-2.5 text-xs font-bold text-[#242933] transition disabled:opacity-50"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Salvando...</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          <span>Salvar no Prontuário</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#4C566A] bg-[#3B4252] hover:bg-[#434C5E] px-3.5 py-2.5 text-xs font-semibold text-[#ECEFF4] transition"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Imprimir / PDF</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
