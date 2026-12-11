'use client';

import React, { useState, useEffect, useTransition, useCallback, useRef } from 'react';
import { 
  buscarHorariosDisponiveisBookingLockAction, 
  createBookingReservation, 
  validarPinBookingAction, 
  verificarStatusAgendamentoAction,
  SlotDisponivel 
} from '@/app/actions/booking-lock';
import {
  Calendar,
  Clock,
  User,
  Users,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ChevronRight,
  ArrowLeft,
  MessageCircle,
  MapPin,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Phone
} from 'lucide-react';

interface Servico {
  id: string;
  nome_servico: string;
  duracao_minutos: number;
  intervalo_minutos?: number;
  preco: number;
  exige_sinal?: boolean;
  valor_sinal?: number;
}

interface Profissional {
  id: string;
  nome: string;
  foto_url?: string | null;
  bio?: string | null;
  ativo: boolean;
}

interface Lojista {
  id: string;
  nome_estabelecimento: string;
  whatsapp_notificacao?: string | null;
  cor_primaria?: string | null;
  logo_url?: string | null;
  ticket_medio_padrao?: number;
  modo_avaliacao?: 'automatico' | 'manual' | 'desativado';
  google_review_url?: string | null;
  is_founder?: boolean;
  ai_credits?: number;
  use_ai_agent?: boolean;
  knowledge_base?: string | null;
  business_niche?: string;
}

interface AgendamentoClientProps {
  lojista: Lojista;
  servicos: Servico[];
  profissionais: Profissional[];
}

type BookingStep = 
  | 'servico' 
  | 'profissional' 
  | 'data_hora' 
  | 'identificacao' 
  | 'checkout_pix' 
  | 'lock_pin' 
  | 'sucesso';

export default function AgendamentoClient({
  lojista,
  servicos,
  profissionais,
}: AgendamentoClientProps) {
  const [step, setStep] = useState<BookingStep>('servico');

  // Seleções do Fluxo
  const [selectedServico, setSelectedServico] = useState<Servico | null>(null);
  const [selectedProfissional, setSelectedProfissional] = useState<Profissional | null>(null);
  const [isQualquerProfissional, setIsQualquerProfissional] = useState(true);

  // Data e Horários
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [horarios, setHorarios] = useState<SlotDisponivel[]>([]);
  const [loadingHorarios, setLoadingHorarios] = useState(false);
  const [selectedHorario, setSelectedHorario] = useState<SlotDisponivel | null>(null);

  // Identificação do Cliente
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');

  // Lock Provisório & Temporizadores
  const [reservaId, setReservaId] = useState<string>('');
  const [lockExpires, setLockExpires] = useState<Date | null>(null);
  const [timeLeft, setTimeLeft] = useState('10:00');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Estado Rota PIN (Sem Sinal)
  const [pin, setPin] = useState('');

  // Estado Rota Pix (Com Sinal Asaas)
  const [pixQrCode, setPixQrCode] = useState<string>('');
  const [pixCopiaECola, setPixCopiaECola] = useState<string>('');
  const [copiadoPix, setCopiadoPix] = useState(false);

  const [isPendingReserve, startTransitionReserve] = useTransition();
  const [isPendingPin, startTransitionPin] = useTransition();

  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  // Gerar os próximos 14 dias no calendário
  const diasDisponiveis = React.useMemo(() => {
    const list = [];
    const hoje = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date();
      d.setDate(hoje.getDate() + i);
      list.push({
        iso: d.toISOString().split('T')[0],
        diaSemana: d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', ''),
        diaNumero: d.getDate(),
        mes: d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''),
      });
    }
    return list;
  }, []);

  // Buscar horários sempre que data, serviço ou profissional mudar
  useEffect(() => {
    if (step === 'data_hora' && selectedServico && selectedDate) {
      setLoadingHorarios(true);
      setErrorMessage(null);

      const profId = isQualquerProfissional ? 'qualquer' : selectedProfissional?.id;

      buscarHorariosDisponiveisBookingLockAction(lojista.id, selectedServico.id, selectedDate, profId)
        .then((res) => {
          setHorarios(res);
          setSelectedHorario(null);
        })
        .catch((err: unknown) => {
          const msg = err instanceof Error ? err.message : 'Erro ao buscar horários disponíveis.';
          setErrorMessage(msg);
          setHorarios([]);
        })
        .finally(() => setLoadingHorarios(false));
    }
  }, [selectedDate, step, selectedServico, selectedProfissional, isQualquerProfissional, lojista.id]);

  // Cronômetro decrescente do Lock (10 min no PIN / 13 min no Pix)
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if ((step === 'lock_pin' || step === 'checkout_pix') && lockExpires) {
      interval = setInterval(() => {
        const diff = lockExpires.getTime() - Date.now();
        if (diff <= 0) {
          clearInterval(interval);
          alert('O tempo limite de reserva expirou. Por favor, escolha um novo horário.');
          setStep('data_hora');
        } else {
          const m = Math.floor(diff / 60000);
          const s = Math.floor((diff % 60000) / 1000);
          setTimeLeft(`${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, lockExpires]);

  // Polling de pagamento Pix (monitora transição para confirmado pelo webhook)
  useEffect(() => {
    if (step === 'checkout_pix' && reservaId) {
      pollingRef.current = setInterval(async () => {
        try {
          const res = await verificarStatusAgendamentoAction(reservaId);
          if (res.status === 'confirmado') {
            if (pollingRef.current) clearInterval(pollingRef.current);
            setStep('sucesso');
          }
        } catch {
          // Ignora falhas esporádicas no polling
        }
      }, 4000);
    }

    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
    };
  }, [step, reservaId]);

  // Submeter Reserva e Criar Lock
  const handleIniciarReserva = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHorario || !selectedServico) return;
    setErrorMessage(null);

    const cleanTelefone = telefone.replace(/\D/g, '');
    if (cleanTelefone.length < 10) {
      setErrorMessage('Informe o telefone WhatsApp com DDD (mínimo 10 dígitos).');
      return;
    }

    startTransitionReserve(async () => {
      try {
        const profId = isQualquerProfissional
          ? 'qualquer'
          : selectedProfissional?.id || selectedHorario.profissionalId;

        const res = await createBookingReservation({
          lojista_id: lojista.id,
          servico_id: selectedServico.id,
          profissional_id: profId,
          data_horario: selectedHorario.inicio,
          cliente_nome: nome.trim(),
          cliente_telefone: cleanTelefone,
        });

        if (!res.success) {
          setErrorMessage(res.error);
          return;
        }

        setReservaId(res.agendamentoId);

        if (res.mode === 'pix') {
          setPixQrCode(res.qrCode);
          setPixCopiaECola(res.copiaECola);
          setLockExpires(new Date(Date.now() + 13 * 60 * 1000));
          setStep('checkout_pix');
        } else {
          setLockExpires(new Date(Date.now() + 10 * 60 * 1000));
          setStep('lock_pin');
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Falha ao processar reserva provisória.';
        setErrorMessage(msg);
      }
    });
  };

  // Validar PIN de confirmação
  const handleConfirmarPin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    startTransitionPin(async () => {
      try {
        const res = await validarPinBookingAction(reservaId, pin, telefone, lojista.id);
        if (res.success) {
          setStep('sucesso');
        } else {
          setErrorMessage(res.error || 'Código PIN inválido ou expirado. Verifique a mensagem recebida no WhatsApp.');
        }
      } catch (err: unknown) {
        setErrorMessage('Não foi possível confirmar seu agendamento. Tente novamente.');
      }
    });
  };

  // Copiar código Copia e Cola
  const handleCopiarPix = async () => {
    try {
      await navigator.clipboard.writeText(pixCopiaECola);
      setCopiadoPix(true);
      setTimeout(() => setCopiadoPix(false), 3000);
    } catch {
      setCopiadoPix(true);
    }
  };

  // Gerar Link Google Calendar Dinâmico
  const gerarLinkGoogleCalendar = useCallback(() => {
    if (!selectedHorario || !selectedServico) return '#';

    try {
      const startDate = new Date(selectedHorario.inicio);
      const duracao = selectedServico.duracao_minutos || 30;
      const endDate = new Date(startDate.getTime() + duracao * 60000);

      const formatCalDate = (d: Date) => d.toISOString().replace(/-|:|\.\d\d\d/g, '');

      const startIso = formatCalDate(startDate);
      const endIso = formatCalDate(endDate);

      const titulo = `${selectedServico.nome_servico} - ${lojista.nome_estabelecimento}`;
      const profNome = isQualquerProfissional ? 'Profissional da Equipe' : selectedProfissional?.nome || 'Profissional';
      const detalhes = `Agendamento confirmado no ${lojista.nome_estabelecimento}.\nServiço: ${selectedServico.nome_servico}\nProfissional: ${profNome}\nCliente: ${nome}\nValor: R$ ${Number(selectedServico.preco).toFixed(2).replace('.', ',')}`;
      const local = lojista.nome_estabelecimento;

      return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(titulo)}&dates=${startIso}/${endIso}&details=${encodeURIComponent(detalhes)}&location=${encodeURIComponent(local)}`;
    } catch {
      return '#';
    }
  }, [selectedHorario, selectedServico, lojista.nome_estabelecimento, isQualquerProfissional, selectedProfissional, nome]);

  // Obter número da etapa para Stepper
  const getStepNumber = () => {
    switch (step) {
      case 'servico': return 1;
      case 'profissional': return 2;
      case 'data_hora': return 3;
      case 'identificacao':
      case 'lock_pin':
      case 'checkout_pix': return 4;
      case 'sucesso': return 4;
      default: return 1;
    }
  };

  const stepNumber = getStepNumber();

  return (
    <div className="w-full max-w-2xl mx-auto rounded-3xl bg-[#FFFFFF] border border-[#D8DEE9] p-5 sm:p-8 text-[#2E3440] shadow-sm transition-all">
      {/* STEPPER INDICATOR (APP NATIVO FEEL) */}
      {step !== 'sucesso' && (
        <div className="mb-6 pb-5 border-b border-[#D8DEE9]">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#4C566A] mb-2.5">
            <span className="flex items-center gap-1.5 text-[#5E81AC]">
              <Sparkles className="w-3.5 h-3.5" />
              Etapa {stepNumber} de 4
            </span>
            <span className="text-[#2E3440] font-semibold">
              {step === 'servico' && '1. Escolha do Serviço'}
              {step === 'profissional' && '2. Escolha do Profissional'}
              {step === 'data_hora' && '3. Data & Horário'}
              {(step === 'identificacao' || step === 'lock_pin' || step === 'checkout_pix') && '4. Confirmação & Contato'}
            </span>
          </div>
          {/* Segmented Progress Bar */}
          <div className="grid grid-cols-4 gap-1.5 h-1.5 w-full">
            <div className={`rounded-full transition-all duration-300 ${stepNumber >= 1 ? 'bg-[#5E81AC]' : 'bg-[#E5E9F0]'}`} />
            <div className={`rounded-full transition-all duration-300 ${stepNumber >= 2 ? 'bg-[#5E81AC]' : 'bg-[#E5E9F0]'}`} />
            <div className={`rounded-full transition-all duration-300 ${stepNumber >= 3 ? 'bg-[#5E81AC]' : 'bg-[#E5E9F0]'}`} />
            <div className={`rounded-full transition-all duration-300 ${stepNumber >= 4 ? 'bg-[#5E81AC]' : 'bg-[#E5E9F0]'}`} />
          </div>
        </div>
      )}

      {/* MENSAGEM DE ERRO COM ALERTA VISUAL */}
      {errorMessage && (
        <div className="mb-6 rounded-2xl bg-[#D08770]/15 border border-[#D08770]/60 p-4 text-xs font-medium text-[#2E3440] flex items-start gap-3 shadow-sm">
          <AlertCircle className="w-5 h-5 text-[#BF616A] shrink-0 mt-0.5" />
          <span className="flex-1 leading-relaxed">{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-xs text-[#4C566A] hover:text-[#2E3440] p-1 rounded-lg hover:bg-[#D08770]/20 transition"
          >
            ✕
          </button>
        </div>
      )}

      {/* ==================================================== */}
      {/* PASSO 1: SELEÇÃO DE SERVIÇO                          */}
      {/* ==================================================== */}
      {step === 'servico' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-black text-[#2E3440] tracking-tight">
              Escolha o serviço
            </h2>
            <p className="text-xs text-[#4C566A] mt-1">
              Selecione o procedimento que deseja realizar no {lojista.nome_estabelecimento}.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {servicos.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSelectedServico(s);
                  if (profissionais && profissionais.length > 1) {
                    setStep('profissional');
                  } else {
                    setIsQualquerProfissional(true);
                    if (profissionais.length === 1) setSelectedProfissional(profissionais[0]);
                    setStep('data_hora');
                  }
                }}
                className="text-left rounded-2xl border border-[#D8DEE9] bg-[#FFFFFF] p-4.5 hover:border-[#5E81AC] hover:bg-[#E5E9F0]/60 active:scale-[0.99] transition-all group flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-bold text-sm text-[#2E3440] group-hover:text-[#5E81AC] transition-colors leading-snug">
                      {s.nome_servico}
                    </h3>
                    <span className="text-sm font-black text-[#2F6F4E] font-mono tabular-nums whitespace-nowrap shrink-0">
                      R$ {Number(s.preco).toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-2.5 text-[11px] text-[#4C566A] tabular-nums">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#5E81AC]" />
                      {s.duracao_minutos} min
                    </span>
                    {s.intervalo_minutos && s.intervalo_minutos > 0 ? (
                      <span className="text-[#4C566A]/70">• +{s.intervalo_minutos}m intervalo</span>
                    ) : null}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#D8DEE9] flex items-center justify-between">
                  {s.exige_sinal && s.valor_sinal && Number(s.valor_sinal) > 0 ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EBCB8B]/30 text-[#2E3440] text-[10px] font-bold border border-[#EBCB8B] tabular-nums">
                      ⭐ Sinal Pix R$ {Number(s.valor_sinal).toFixed(2).replace('.', ',')}
                    </span>
                  ) : (
                    <span className="text-[10px] text-[#4C566A] font-medium">Pagamento no local</span>
                  )}
                  <span className="text-xs font-semibold text-[#5E81AC] group-hover:translate-x-0.5 transition-transform flex items-center">
                    Selecionar &rarr;
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* PASSO 2: SELEÇÃO DE PROFISSIONAL                     */}
      {/* ==================================================== */}
      {step === 'profissional' && (
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => setStep('servico')}
            className="text-xs font-semibold text-[#4C566A] hover:text-[#5E81AC] flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Trocar de Serviço</span>
          </button>

          <div>
            <h2 className="text-2xl font-black text-[#2E3440] tracking-tight">
              Selecione o profissional
            </h2>
            <p className="text-xs text-[#4C566A] mt-1 tabular-nums">
              Serviço: <strong className="text-[#2E3440]">{selectedServico?.nome_servico}</strong> • R$ {Number(selectedServico?.preco).toFixed(2).replace('.', ',')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Opção Qualquer Profissional */}
            <button
              type="button"
              onClick={() => {
                setIsQualquerProfissional(true);
                setSelectedProfissional(null);
                setStep('data_hora');
              }}
              className="text-left rounded-2xl border-2 border-dashed border-[#5E81AC]/60 bg-[#ECEFF4]/70 p-4.5 hover:border-[#5E81AC] hover:bg-[#E5E9F0] active:scale-[0.99] transition-all flex items-center gap-4 sm:col-span-2 group shadow-sm"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#5E81AC]/15 text-[#5E81AC] flex items-center justify-center text-xl font-bold group-hover:scale-105 transition-transform border border-[#5E81AC]/30 shrink-0">
                <Users className="w-6 h-6 text-[#5E81AC]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm text-[#2E3440] group-hover:text-[#5E81AC] transition-colors truncate">
                    Qualquer Profissional Disponível
                  </h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#A3BE8C]/35 text-[#2E3440] border border-[#A3BE8C] shrink-0">
                    Mais Rápido
                  </span>
                </div>
                <p className="text-xs text-[#4C566A] mt-1 line-clamp-1">
                  Encontre a maior variedade de horários livres com qualquer membro da equipe.
                </p>
              </div>
            </button>

            {/* Profissionais Nominais */}
            {profissionais.map((prof) => (
              <button
                key={prof.id}
                type="button"
                onClick={() => {
                  setIsQualquerProfissional(false);
                  setSelectedProfissional(prof);
                  setStep('data_hora');
                }}
                className="text-left rounded-2xl border border-[#D8DEE9] bg-[#FFFFFF] p-4 hover:border-[#5E81AC] hover:bg-[#E5E9F0]/60 active:scale-[0.99] transition-all flex items-center gap-3.5 group shadow-sm"
              >
                {prof.foto_url ? (
                  <img
                    src={prof.foto_url}
                    alt={prof.nome}
                    className="w-12 h-12 rounded-2xl object-cover border border-[#D8DEE9] shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#5E81AC] to-[#81A1C1] text-white flex items-center justify-center font-bold text-base shadow-sm shrink-0">
                    {prof.nome.charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-[#2E3440] group-hover:text-[#5E81AC] transition-colors truncate">
                    {prof.nome}
                  </h3>
                  {prof.bio ? (
                    <p className="text-[11px] text-[#4C566A] line-clamp-1 mt-0.5">
                      {prof.bio}
                    </p>
                  ) : (
                    <p className="text-[11px] text-[#4C566A]/80 mt-0.5">Especialista</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* PASSO 3: ESCOLHA DE DATA E HORÁRIO                   */}
      {/* ==================================================== */}
      {step === 'data_hora' && (
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => {
              if (profissionais && profissionais.length > 1) {
                setStep('profissional');
              } else {
                setStep('servico');
              }
            }}
            className="text-xs font-semibold text-[#4C566A] hover:text-[#5E81AC] flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar</span>
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-2xl font-black text-[#2E3440] tracking-tight">
                Escolha o dia e horário
              </h2>
              <p className="text-xs text-[#4C566A] mt-1">
                {selectedServico?.nome_servico} • {isQualquerProfissional ? 'Qualquer Profissional' : selectedProfissional?.nome}
              </p>
            </div>
            <div className="text-lg font-black text-[#2F6F4E] font-mono tabular-nums">
              R$ {Number(selectedServico?.preco).toFixed(2).replace('.', ',')}
            </div>
          </div>

          {/* Carrossel de Datas Próximas */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[#4C566A] mb-2.5 block">
              Próximos Dias Disponíveis
            </label>
            <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-thin">
              {diasDisponiveis.map((d) => {
                const isSelected = selectedDate === d.iso;
                return (
                  <button
                    key={d.iso}
                    type="button"
                    onClick={() => setSelectedDate(d.iso)}
                    className={`shrink-0 flex flex-col items-center justify-center h-21 w-16 rounded-2xl border transition-all ${
                      isSelected
                        ? 'border-[#5E81AC] bg-[#5E81AC] text-white shadow-sm scale-102'
                        : 'border-[#D8DEE9] text-[#2E3440] bg-[#E5E9F0] hover:bg-[#D8DEE9]'
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider">{d.diaSemana}</span>
                    <span className="text-2xl font-black leading-tight my-0.5 tabular-nums">{d.diaNumero}</span>
                    <span className="text-[9px] uppercase opacity-80">{d.mes}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grade de Horários */}
          <div className="space-y-3 pt-2">
            <label className="text-xs font-bold uppercase tracking-wider text-[#4C566A] block">
              Horários Livres
            </label>

            {loadingHorarios && (
              <div className="py-12 text-center text-xs text-[#5E81AC] font-medium animate-pulse rounded-2xl border border-[#D8DEE9] bg-[#ECEFF4]">
                Consultando grade de atendimento em tempo real...
              </div>
            )}

            {!loadingHorarios && horarios.length === 0 && (
              <div className="rounded-2xl border border-[#D8DEE9] bg-[#ECEFF4] p-8 text-center text-xs text-[#4C566A]">
                Não há horários disponíveis para esta data. Por favor, escolha outro dia acima.
              </div>
            )}

            {!loadingHorarios && horarios.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5 max-h-64 overflow-y-auto pr-1">
                {horarios.map((slot) => {
                  const isSelected = selectedHorario?.inicio === slot.inicio;
                  return (
                    <button
                      key={slot.inicio}
                      type="button"
                      onClick={() => setSelectedHorario(slot)}
                      className={`min-h-[44px] py-2.5 px-3 rounded-xl border text-xs font-bold transition-all font-mono tabular-nums active:scale-95 ${
                        isSelected
                          ? 'border-[#5E81AC] bg-[#5E81AC] text-white shadow-sm font-black'
                          : 'border-[#D8DEE9] bg-[#E5E9F0] text-[#2E3440] hover:bg-[#D8DEE9] hover:border-[#5E81AC]/50'
                      }`}
                    >
                      {slot.horaFormatada}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {selectedHorario && (
            <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#ECEFF4] p-4 rounded-2xl border border-[#D8DEE9]">
              <div className="text-xs text-[#4C566A]">
                <span>Horário selecionado: </span>
                <strong className="text-[#2E3440] font-mono tabular-nums text-sm">{selectedHorario.horaFormatada}</strong>
                <span className="text-[#4C566A] block text-[11px] mt-0.5 tabular-nums">
                  {selectedDate.split('-').reverse().join('/')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setStep('identificacao')}
                className="min-h-[44px] px-6 py-3 rounded-xl bg-[#5E81AC] hover:bg-[#4C6E96] text-white text-xs font-bold transition shadow-sm flex items-center justify-center gap-1.5 active:scale-95"
              >
                <span>Prosseguir para Dados</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==================================================== */}
      {/* PASSO 4: IDENTIFICAÇÃO E CONFIRMAÇÃO                 */}
      {/* ==================================================== */}
      {step === 'identificacao' && (
        <form onSubmit={handleIniciarReserva} className="space-y-6">
          <button
            type="button"
            onClick={() => setStep('data_hora')}
            className="text-xs font-semibold text-[#4C566A] hover:text-[#5E81AC] flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar para Horários</span>
          </button>

          <div>
            <h2 className="text-2xl font-black text-[#2E3440] tracking-tight">
              Seus Dados de Contato
            </h2>
            <p className="text-xs text-[#4C566A] mt-1">
              Informe seu WhatsApp para receber a confirmação e lembretes automáticos.
            </p>
          </div>

          {/* Resumo Card */}
          <div className="p-4.5 rounded-2xl bg-[#ECEFF4] border border-[#D8DEE9] space-y-2.5 text-xs">
            <div className="flex justify-between items-center text-[#2E3440]">
              <span className="text-[#4C566A]">Serviço:</span>
              <strong className="text-[#2E3440] font-semibold">{selectedServico?.nome_servico}</strong>
            </div>
            <div className="flex justify-between items-center text-[#2E3440]">
              <span className="text-[#4C566A]">Profissional:</span>
              <strong className="text-[#2E3440] font-semibold">
                {isQualquerProfissional ? 'Qualquer Profissional Disponível' : selectedProfissional?.nome}
              </strong>
            </div>
            <div className="flex justify-between items-center text-[#2E3440]">
              <span className="text-[#4C566A]">Data e Horário:</span>
              <strong className="text-[#5E81AC] font-mono tabular-nums font-bold">
                {selectedDate.split('-').reverse().join('/')} às {selectedHorario?.horaFormatada}
              </strong>
            </div>
            <div className="flex justify-between items-center text-[#2E3440] pt-2.5 border-t border-[#D8DEE9]">
              <span className="text-[#4C566A]">Valor do Serviço:</span>
              <strong className="text-[#2F6F4E] font-mono tabular-nums text-sm">
                R$ {Number(selectedServico?.preco).toFixed(2).replace('.', ',')}
              </strong>
            </div>
            {selectedServico?.exige_sinal && Number(selectedServico.valor_sinal) > 0 && (
              <div className="flex justify-between items-center text-[#2E3440] bg-[#EBCB8B]/30 border border-[#EBCB8B] rounded-xl px-3 py-2 font-bold">
                <span>Sinal Necessário (Pix):</span>
                <span className="font-mono tabular-nums">
                  R$ {Number(selectedServico.valor_sinal).toFixed(2).replace('.', ',')}
                </span>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-[#2E3440] block mb-1.5 uppercase tracking-wider">
                Seu Nome Completo *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#4C566A]">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex: Carlos Oliveira"
                  className="w-full rounded-xl border border-[#D8DEE9] bg-[#FFFFFF] pl-10 pr-3.5 py-3 text-xs text-[#2E3440] placeholder-[#4C566A]/60 focus:outline-none focus:border-[#5E81AC] focus:ring-2 focus:ring-[#5E81AC]/20 transition"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#2E3440] block mb-1.5 uppercase tracking-wider">
                WhatsApp com DDD *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#4C566A]">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  type="tel"
                  required
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value.replace(/\D/g, ''))}
                  placeholder="DDD + Celular (ex: 31 99999-8888)"
                  className="w-full rounded-xl border border-[#D8DEE9] bg-[#FFFFFF] pl-10 pr-3.5 py-3 text-xs text-[#2E3440] font-mono tabular-nums placeholder-[#4C566A]/60 focus:outline-none focus:border-[#5E81AC] focus:ring-2 focus:ring-[#5E81AC]/20 transition"
                />
              </div>
              <span className="text-[11px] text-[#4C566A] mt-1.5 block">
                {selectedServico?.exige_sinal && Number(selectedServico.valor_sinal) > 0
                  ? 'Você pagará o sinal via Pix na próxima tela para garantir a vaga.'
                  : 'Enviaremos um código PIN de 6 dígitos no seu WhatsApp para confirmar a reserva.'}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isPendingReserve}
            className="w-full min-h-[48px] py-4 rounded-2xl bg-[#A3BE8C] text-[#2E3440] font-bold text-xs uppercase tracking-wider hover:bg-[#93b379] disabled:opacity-50 transition shadow-sm active:scale-98 flex items-center justify-center gap-2"
          >
            {isPendingReserve ? (
              <span>Processando Trava de Horário...</span>
            ) : selectedServico?.exige_sinal && Number(selectedServico.valor_sinal) > 0 ? (
              <span>Garantir Horário com Sinal Pix &rarr;</span>
            ) : (
              <span>Garantir Horário (Trava de 10 min) &rarr;</span>
            )}
          </button>
        </form>
      )}

      {/* ==================================================== */}
      {/* PASSO 5A: CHECKOUT PIX (COM SINAL ASAAS)             */}
      {/* ==================================================== */}
      {step === 'checkout_pix' && (
        <div className="space-y-6 text-center">
          <div className="bg-[#EBCB8B]/20 border border-[#EBCB8B] rounded-3xl p-6 space-y-2 shadow-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#2E3440] border border-[#D08770]/50">
              <span className="h-2 w-2 rounded-full bg-[#D08770] animate-ping" />
              Horário Travado no Pix
            </span>

            <h2 className="text-xl font-bold text-[#2E3440] pt-2">
              Pague o Sinal via Pix para Confirmar
            </h2>

            <p className="text-xs text-[#4C566A]">
              Seu horário está bloqueado temporariamente. O pagamento deve ser concluído em:
            </p>

            <div className="text-4xl font-black text-[#2E3440] tabular-nums font-mono py-1">
              {timeLeft}
            </div>

            <p className="text-xs text-[#4C566A]">
              Assim que o Pix for compensado, sua reserva será confirmada automaticamente.
            </p>
          </div>

          {/* QR Code Pix */}
          {pixQrCode && (
            <div className="flex flex-col items-center justify-center p-5 bg-white border border-[#D8DEE9] rounded-2xl max-w-xs mx-auto shadow-sm">
              <img
                src={`data:image/png;base64,${pixQrCode}`}
                alt="QR Code Pix"
                className="w-48 h-48 object-contain"
              />
              <span className="text-[11px] text-[#4C566A] font-bold mt-2">
                Abra o app do seu banco e aponte a câmera
              </span>
            </div>
          )}

          {/* Código Copia e Cola */}
          {pixCopiaECola && (
            <div className="space-y-2 max-w-md mx-auto text-left">
              <label className="text-xs font-bold text-[#2E3440] block text-center uppercase tracking-wider">
                Ou utilize o Pix Copia e Cola
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={pixCopiaECola}
                  className="flex-1 px-3.5 py-2.5 bg-[#ECEFF4] border border-[#D8DEE9] rounded-xl text-xs text-[#2E3440] font-mono truncate focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopiarPix}
                  className="min-h-[42px] px-4 py-2.5 bg-[#5E81AC] text-white text-xs font-bold rounded-xl hover:bg-[#4C6E96] transition whitespace-nowrap flex items-center gap-1.5 active:scale-95"
                >
                  {copiadoPix ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          <div className="text-xs text-[#5E81AC] font-medium animate-pulse flex items-center justify-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#5E81AC] animate-ping" />
            <span>Aguardando compensação do banco... A tela avançará automaticamente.</span>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* PASSO 5B: CONFIRMAÇÃO POR PIN (SEM SINAL)            */}
      {/* ==================================================== */}
      {step === 'lock_pin' && (
        <form onSubmit={handleConfirmarPin} className="space-y-6 text-center">
          <div className="bg-[#EBCB8B]/20 border border-[#EBCB8B] rounded-3xl p-6 space-y-2 shadow-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#2E3440] border border-[#D08770]/50">
              <span className="h-2 w-2 rounded-full bg-[#D08770] animate-ping" />
              Horário Bloqueado Exclusivamente para Você
            </span>

            <h2 className="text-xl font-bold text-[#2E3440] pt-2">
              Confirme seu Agendamento
            </h2>

            <p className="text-xs text-[#4C566A]">
              O horário permanecerá reservado exclusivamente para você durante:
            </p>

            <div className="text-4xl font-black text-[#2E3440] tabular-nums font-mono py-1">
              {timeLeft}
            </div>

            <p className="text-xs text-[#4C566A]">
              Enviamos um código PIN de 6 dígitos no seu WhatsApp. Digite abaixo para confirmar:
            </p>
          </div>

          <div className="space-y-2 max-w-xs mx-auto text-left">
            <label className="text-xs font-bold text-[#2E3440] block text-center uppercase tracking-wider">
              Código PIN de Confirmação
            </label>
            <input
              type="text"
              required
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
              className="w-full rounded-2xl border border-[#D8DEE9] bg-[#FFFFFF] p-3.5 text-center tracking-widest font-mono tabular-nums font-bold text-2xl text-[#2E3440] focus:border-[#5E81AC] focus:ring-2 focus:ring-[#5E81AC]/20 focus:outline-none transition shadow-sm"
            />
          </div>

          <button
            type="submit"
            disabled={isPendingPin || pin.length < 6}
            className="w-full min-h-[48px] py-4 rounded-2xl bg-[#A3BE8C] hover:bg-[#93b379] text-[#2E3440] text-xs font-bold uppercase tracking-wider disabled:opacity-50 transition shadow-sm active:scale-98 flex items-center justify-center gap-2"
          >
            {isPendingPin ? (
              <span>Validando PIN...</span>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirmar e Finalizar Agendamento</span>
              </>
            )}
          </button>
        </form>
      )}

      {/* ==================================================== */}
      {/* PASSO 6: CONFIRMAÇÃO DE SUCESSO (ENRIQUECIDA)        */}
      {/* ==================================================== */}
      {step === 'sucesso' && (
        <div className="py-6 space-y-6 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#A3BE8C]/25 border border-[#A3BE8C] text-[#2F6F4E] shadow-sm animate-in zoom-in-50 duration-300">
            <CheckCircle2 className="w-10 h-10 text-[#2F6F4E]" />
          </div>

          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#A3BE8C]/25 text-[#2E3440] text-xs font-bold border border-[#A3BE8C]">
              Reserva 100% Confirmada
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#2E3440] tracking-tight">
              Tudo pronto, {nome.split(' ')[0]}!
            </h2>
            <p className="text-xs sm:text-sm text-[#4C566A] max-w-md mx-auto leading-relaxed">
              Seu agendamento foi registrado com sucesso na agenda do <strong className="text-[#2E3440]">{lojista.nome_estabelecimento}</strong>.
            </p>
          </div>

          {/* CARD DE RESUMO DA RESERVA */}
          <div className="p-5 rounded-2xl bg-[#ECEFF4] border border-[#D8DEE9] text-left space-y-3 text-xs max-w-md mx-auto shadow-sm">
            <div className="flex justify-between items-center text-[#4C566A]">
              <span>Estabelecimento:</span>
              <strong className="text-[#2E3440] font-semibold">{lojista.nome_estabelecimento}</strong>
            </div>
            <div className="flex justify-between items-center text-[#4C566A]">
              <span>Serviço:</span>
              <strong className="text-[#5E81AC] font-semibold">{selectedServico?.nome_servico}</strong>
            </div>
            <div className="flex justify-between items-center text-[#4C566A]">
              <span>Profissional:</span>
              <strong className="text-[#2E3440] font-semibold">
                {isQualquerProfissional ? 'Qualquer Disponível' : selectedProfissional?.nome}
              </strong>
            </div>
            <div className="flex justify-between items-center text-[#4C566A]">
              <span>Data & Horário:</span>
              <strong className="text-[#2F6F4E] font-mono tabular-nums text-sm">
                {selectedDate.split('-').reverse().join('/')} às {selectedHorario?.horaFormatada}
              </strong>
            </div>
            <div className="flex justify-between items-center text-[#4C566A] pt-2.5 border-t border-[#D8DEE9]">
              <span>Valor Total:</span>
              <strong className="text-[#2E3440] font-mono tabular-nums text-sm">
                R$ {Number(selectedServico?.preco).toFixed(2).replace('.', ',')}
              </strong>
            </div>
          </div>

          {/* AÇÕES DE PÓS-AGENDAMENTO */}
          <div className="space-y-3 max-w-md mx-auto pt-2">
            {/* Botão Adicionar ao Google Agenda */}
            <a
              href={gerarLinkGoogleCalendar()}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[44px] py-3.5 px-4 rounded-xl bg-[#5E81AC] hover:bg-[#4C6E96] text-white font-bold text-xs uppercase tracking-wider transition shadow-sm flex items-center justify-center gap-2 active:scale-98"
            >
              <Calendar className="w-4 h-4" />
              <span>Adicionar ao Google Agenda</span>
              <ExternalLink className="w-3.5 h-3.5 ml-1 opacity-80" />
            </a>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Botão Falar no WhatsApp */}
              {lojista.whatsapp_notificacao && (
                <a
                  href={`https://wa.me/${lojista.whatsapp_notificacao.replace(/\D/g, '')}?text=${encodeURIComponent(`Olá! Acabei de agendar um horário para ${selectedServico?.nome_servico} no dia ${selectedDate.split('-').reverse().join('/')} às ${selectedHorario?.horaFormatada}.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] py-3 px-3 rounded-xl bg-[#E5E9F0] hover:bg-[#D8DEE9] text-[#2E3440] font-bold text-xs transition border border-[#D8DEE9] flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4 text-[#2F6F4E]" />
                  <span>Falar no WhatsApp</span>
                </a>
              )}

              {/* Botão Ver Localização no Mapa */}
              <a
                href={lojista.google_review_url || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lojista.nome_estabelecimento)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] py-3 px-3 rounded-xl bg-[#E5E9F0] hover:bg-[#D8DEE9] text-[#2E3440] font-bold text-xs transition border border-[#D8DEE9] flex items-center justify-center gap-1.5"
              >
                <MapPin className="w-4 h-4 text-[#5E81AC]" />
                <span>Ver Localização</span>
              </a>
            </div>

            {/* Fazer Novo Agendamento */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedServico(null);
                  setSelectedProfissional(null);
                  setSelectedHorario(null);
                  setPin('');
                  setReservaId('');
                  setErrorMessage(null);
                  setStep('servico');
                }}
                className="text-xs font-semibold text-[#4C566A] hover:text-[#5E81AC] transition underline underline-offset-4"
              >
                Fazer outro agendamento
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
