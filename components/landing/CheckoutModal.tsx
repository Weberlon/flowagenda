'use client';

import React, { useState, useEffect } from 'react';
import { BrandLogo } from '@/components/BrandLogo';
import { OPCAO2_CLASSES, OPCAO2_TOKENS } from '@/lib/theme-opcao2';

export type CheckoutTierId = 'tier_1' | 'tier_2' | 'tier_3';
export type CheckoutCycleId = 'MONTHLY' | 'SEMIANNUALLY' | 'YEARLY';

interface PlanoResumo {
  nome: string;
  MONTHLY: number;
  SEMIANNUALLY: number;
  YEARLY: number;
  mensalEquivalente: {
    MONTHLY: number;
    SEMIANNUALLY: number;
    YEARLY: number;
  };
  taxaSetup: {
    MONTHLY: number;
    SEMIANNUALLY: number;
    YEARLY: number;
  };
}

const PLANOS_CHECKOUT: Record<CheckoutTierId, PlanoResumo> = {
  tier_1: {
    nome: 'Plano Essencial',
    MONTHLY: 59.90,
    SEMIANNUALLY: 329.40,
    YEARLY: 598.80,
    mensalEquivalente: { MONTHLY: 59.90, SEMIANNUALLY: 54.90, YEARLY: 49.90 },
    taxaSetup: { MONTHLY: 99.90, SEMIANNUALLY: 49.90, YEARLY: 0 },
  },
  tier_2: {
    nome: 'Plano Profissional',
    MONTHLY: 99.90,
    SEMIANNUALLY: 539.40,
    YEARLY: 1018.80,
    mensalEquivalente: { MONTHLY: 99.90, SEMIANNUALLY: 89.90, YEARLY: 84.90 },
    taxaSetup: { MONTHLY: 149.90, SEMIANNUALLY: 74.90, YEARLY: 0 },
  },
  tier_3: {
    nome: 'Plano Autoridade',
    MONTHLY: 189.90,
    SEMIANNUALLY: 1019.40,
    YEARLY: 1918.80,
    mensalEquivalente: { MONTHLY: 189.90, SEMIANNUALLY: 169.90, YEARLY: 159.90 },
    taxaSetup: { MONTHLY: 349.90, SEMIANNUALLY: 174.90, YEARLY: 0 },
  },
};

function formatBRL(val: number): string {
  return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42);
}

function formatCpfCnpj(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 14);
  if (digits.length <= 11) {
    return digits
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }
  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

function formatPhoneBR(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTier: CheckoutTierId;
  initialCycle: CheckoutCycleId;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  initialTier,
  initialCycle,
}: CheckoutModalProps) {
  const [nomeEstabelecimento, setNomeEstabelecimento] = useState('');
  const [slugCustomizado, setSlugCustomizado] = useState('');
  const [slugEditadoManualmente, setSlugEditadoManualmente] = useState(false);
  const [nomeResponsavel, setNomeResponsavel] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [businessNiche, setBusinessNiche] = useState('barbearia');
  const [profissionaisExtras, setProfissionaisExtras] = useState(0);
  const [incluirModuloGmn, setIncluirModuloGmn] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [faturasGeradas, setFaturasGeradas] = useState<{
    invoiceUrl: string;
    setupInvoiceUrl: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      setFaturasGeradas(null);
      if (initialTier === 'tier_3') {
        setIncluirModuloGmn(false);
      }
    }
  }, [isOpen, initialTier, initialCycle]);

  const handleNomeEstabelecimentoChange = (val: string) => {
    setNomeEstabelecimento(val);
    if (!slugEditadoManualmente) {
      setSlugCustomizado(slugify(val));
    }
  };

  const handleTrocarPlano = () => {
    onClose();
    const planosEl = document.getElementById('planos');
    if (planosEl) {
      planosEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (!isOpen) return null;

  const plano = PLANOS_CHECKOUT[initialTier] || PLANOS_CHECKOUT.tier_1;
  const mesesCiclo = initialCycle === 'MONTHLY' ? 1 : initialCycle === 'SEMIANNUALLY' ? 6 : 12;
  const valorExtrasCiclo = profissionaisExtras * 20 * mesesCiclo;
  const valorRecorrente = plano[initialCycle] + valorExtrasCiclo;
  const elegivelGmnAvulso = initialTier === 'tier_1' || initialTier === 'tier_2';
  const valorGmnAvulso = elegivelGmnAvulso && incluirModuloGmn ? 247 : 0;
  const valorSetup = plano.taxaSetup[initialCycle] + valorGmnAvulso;
  const cycleLabel =
    initialCycle === 'MONTHLY'
      ? 'Mensal'
      : initialCycle === 'SEMIANNUALLY'
      ? 'Semestral'
      : 'Anual';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    const slugFinal = slugify(slugCustomizado || nomeEstabelecimento);
    if (!slugFinal || slugFinal.length < 3) {
      setErrorMsg('Informe um nome válido para gerar o endereço do seu estabelecimento.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/checkout/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nomeEstabelecimento,
          slug: slugFinal,
          nomeResponsavel,
          whatsapp,
          email,
          cpfCnpj,
          businessNiche,
          tier: initialTier,
          cycle: initialCycle,
          profissionaisExtras,
          incluirModuloGmn: elegivelGmnAvulso ? incluirModuloGmn : false,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 409 && data.field === 'slug') {
          const sufixo = Math.floor(10 + Math.random() * 89);
          setSlugCustomizado(`${slugFinal}-${sufixo}`);
          setSlugEditadoManualmente(true);
        }
        setErrorMsg(data.error || 'Não foi possível concluir sua assinatura.');
        setLoading(false);
        return;
      }

      if (
        data.setupInvoiceUrl &&
        data.invoiceUrl &&
        data.setupInvoiceUrl !== data.invoiceUrl
      ) {
        setFaturasGeradas({
          invoiceUrl: data.invoiceUrl,
          setupInvoiceUrl: data.setupInvoiceUrl,
        });
        setLoading(false);
        return;
      }

      if (data.invoiceUrl) {
        window.location.href = data.invoiceUrl;
        return;
      }

      setErrorMsg('Cadastro realizado, mas não foi possível abrir o link da fatura. Contate o suporte.');
      setLoading(false);
    } catch {
      setErrorMsg('Falha de conexão com o servidor. Tente novamente em instantes.');
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 overflow-y-auto font-sans"
      onClick={() => !loading && onClose()}
    >
      <div
        className="relative w-full max-w-2xl rounded-3xl border border-[#D99B72]/45 bg-gradient-to-b from-[#2E3440] to-[#262C37] text-[#ECEFF4] shadow-2xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header do Modal */}
        <div className="flex items-start justify-between gap-4 border-b border-[#D99B72]/30 bg-[#3B4252] px-6 py-5">
          <div className="flex items-center gap-3.5">
            <BrandLogo variant="icon" showText={false} />
            <div>
              <h3
                className="text-xl sm:text-2xl font-bold text-[#ECEFF4]"
                style={{ fontFamily: OPCAO2_TOKENS.typography.display }}
              >
                Ativar Minha Conta FlowAgenda
              </h3>
              <p className="text-xs text-[#D8DEE9]/70 mt-1">
                Preencha seus dados para criar o ambiente e seguir direto para o pagamento seguro (Pix, Cartão ou Boleto).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-xl p-2 text-[#D8DEE9]/60 hover:bg-[#3B4252] hover:text-[#ECEFF4] transition cursor-pointer"
            aria-label="Fechar checkout"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Resumo Compacto e Fechado do Plano + Ciclo Escolhidos */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#3B4252] bg-[#2E3440] px-4 py-3">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold text-[#ECEFF4]">
              <span className="text-[#88C0D0]">{plano.nome}</span>
              <span className="text-[#4C566A]">•</span>
              <span>{cycleLabel}</span>
              <span className="text-[#4C566A]">•</span>
              <span className="font-mono text-[#ECEFF4]">{formatBRL(valorRecorrente)}</span>
              <span className="text-[#4C566A]">•</span>
              {valorSetup === 0 ? (
                <span className="rounded bg-[#A3BE8C]/20 px-2 py-0.5 text-[11px] font-mono font-black text-[#A3BE8C]">
                  Setup Grátis
                </span>
              ) : (
                <span className="font-mono text-xs text-[#EBCB8B]">
                  + Avulso/Setup {formatBRL(valorSetup)}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleTrocarPlano}
              disabled={loading}
              className="text-xs font-semibold text-[#88C0D0] hover:underline cursor-pointer shrink-0"
            >
              Trocar plano
            </button>
          </div>

          {/* Campos Essenciais */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#D8DEE9]">
                Nome do Estabelecimento *
              </label>
              <input
                type="text"
                required
                value={nomeEstabelecimento}
                onChange={(e) => handleNomeEstabelecimentoChange(e.target.value)}
                placeholder="Ex: Barbearia Imperial"
                className="w-full rounded-xl border border-[#3B4252] bg-[#2E3440] px-3.5 py-2.5 text-sm text-[#ECEFF4] placeholder:text-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#D8DEE9]">
                Seu Nome *
              </label>
              <input
                type="text"
                required
                value={nomeResponsavel}
                onChange={(e) => setNomeResponsavel(e.target.value)}
                placeholder="Ex: Carlos Mendes"
                className="w-full rounded-xl border border-[#3B4252] bg-[#2E3440] px-3.5 py-2.5 text-sm text-[#ECEFF4] placeholder:text-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#D8DEE9]">
                WhatsApp (com DDD) *
              </label>
              <input
                type="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(formatPhoneBR(e.target.value))}
                placeholder="(11) 99999-9999"
                className="w-full rounded-xl border border-[#3B4252] bg-[#2E3440] px-3.5 py-2.5 text-sm font-mono text-[#ECEFF4] placeholder:text-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#D8DEE9]">
                E-mail *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contato@suaempresa.com.br"
                className="w-full rounded-xl border border-[#3B4252] bg-[#2E3440] px-3.5 py-2.5 text-sm text-[#ECEFF4] placeholder:text-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#D8DEE9]">
                CPF ou CNPJ *
              </label>
              <input
                type="text"
                required
                value={cpfCnpj}
                onChange={(e) => setCpfCnpj(formatCpfCnpj(e.target.value))}
                placeholder="000.000.000-00 ou 00.000.000/0001-00"
                className="w-full rounded-xl border border-[#3B4252] bg-[#2E3440] px-3.5 py-2.5 text-sm font-mono text-[#ECEFF4] placeholder:text-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#D8DEE9]">
                Nicho do Negócio *
              </label>
              <select
                value={businessNiche}
                onChange={(e) => setBusinessNiche(e.target.value)}
                className="w-full rounded-xl border border-[#3B4252] bg-[#2E3440] px-3.5 py-2.5 text-sm text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
              >
                <option value="barbearia">Barbearia</option>
                <option value="salao_beleza">Salão de Beleza</option>
                <option value="clinica_estetica">Clínica de Estética / Spa</option>
                <option value="dentista">Dentista / Consultório Odontológico</option>
                <option value="podologia">Podologia / Saúde dos Pés</option>
                <option value="pet_shop">Pet Shop / Clínica Veterinária</option>
                <option value="tatuagem">Estúdio de Tatuagem / Piercing</option>
              </select>
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#88C0D0]">
                Endereço Exclusivo de Agendamento (Gerado Automaticamente)
              </label>
              <div className="flex items-center rounded-xl border border-[#3B4252] bg-[#2E3440] px-3.5 focus-within:border-[#88C0D0]">
                <input
                  type="text"
                  required
                  value={slugCustomizado}
                  onChange={(e) => {
                    setSlugEditadoManualmente(true);
                    setSlugCustomizado(slugify(e.target.value));
                  }}
                  placeholder="seu-estabelecimento"
                  className="w-full bg-transparent py-2 text-xs sm:text-sm font-mono text-[#ECEFF4] outline-none placeholder:text-[#D8DEE9]/40"
                />
                <span className="text-xs font-mono text-[#88C0D0] shrink-0">
                  .flowagenda.online
                </span>
              </div>
            </div>

            {/* Adicionais Opcionais (Upsells) */}
            <div className="sm:col-span-2 space-y-3 rounded-2xl border border-[#4C566A]/60 bg-[#2E3440]/80 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#88C0D0]">
                Adicionais Opcionais
              </p>

              {/* Profissional Extra: R$ 20,00/mês */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-[#3B4252] bg-[#242933] px-3.5 py-2.5">
                <div>
                  <p className="text-xs font-bold text-[#ECEFF4]">
                    Profissional Extra (+ R$ 20,00/mês por colaborador)
                  </p>
                  <p className="text-[11px] text-[#D8DEE9]/70">
                    Adicione agendas extras além do limite padrão do plano.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setProfissionaisExtras((prev) => Math.max(0, prev - 1))}
                    className="h-8 w-8 rounded-lg border border-[#4C566A] bg-[#3B4252] text-sm font-bold text-[#ECEFF4] hover:bg-[#434C5E] cursor-pointer"
                    aria-label="Remover profissional extra"
                  >
                    -
                  </button>
                  <span className="w-7 text-center font-mono text-sm font-bold text-[#ECEFF4]">
                    {profissionaisExtras}
                  </span>
                  <button
                    type="button"
                    onClick={() => setProfissionaisExtras((prev) => Math.min(20, prev + 1))}
                    className="h-8 w-8 rounded-lg border border-[#4C566A] bg-[#3B4252] text-sm font-bold text-[#ECEFF4] hover:bg-[#434C5E] cursor-pointer"
                    aria-label="Adicionar profissional extra"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Módulo Avulso Google Meu Negócio: R$ 247,00 (apenas Tiers 1 e 2) */}
              {elegivelGmnAvulso ? (
                <label className="flex items-start gap-3 rounded-xl border border-[#EBCB8B]/35 bg-[#EBCB8B]/10 px-3.5 py-3 cursor-pointer hover:bg-[#EBCB8B]/15 transition-colors">
                  <input
                    type="checkbox"
                    checked={incluirModuloGmn}
                    onChange={(e) => setIncluirModuloGmn(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#EBCB8B]"
                  />
                  <div className="flex-1 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[#ECEFF4]">
                        Módulo Avulso Google Meu Negócio
                      </span>
                      <span className="font-mono font-bold text-[#EBCB8B]">
                        + R$ 247,00 (taxa única)
                      </span>
                    </div>
                    <p className="text-[11px] text-[#D8DEE9]/80 mt-0.5">
                      Auditoria manual do perfil, ajuste de categorias e parametrização do link de agendamento no Google.
                    </p>
                  </div>
                </label>
              ) : (
                <div className="rounded-xl border border-[#A3BE8C]/35 bg-[#A3BE8C]/10 px-3.5 py-2.5 text-[11px] font-semibold text-[#A3BE8C]">
                  ✓ Otimização completa do Google Meu Negócio já está inclusa no Plano Autoridade.
                </div>
              )}
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-[#BF616A]/50 bg-[#BF616A]/15 p-3.5 text-xs font-medium text-[#ECEFF4]">
              ⚠️ {errorMsg}
            </div>
          )}

          {/* Rodapé / Botão de Finalizar ou Links de Pagamento (quando houver 2 faturas) */}
          {faturasGeradas ? (
            <div className="space-y-3 rounded-2xl border border-[#A3BE8C]/40 bg-[#A3BE8C]/10 p-4">
              <p className="text-xs font-bold text-[#A3BE8C]">
                ✓ Conta criada! Como seu pedido possui taxa avulsa + assinatura, conclua os dois pagamentos abaixo:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={faturasGeradas.setupInvoiceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#EBCB8B]/50 bg-[#EBCB8B]/15 px-4 py-3 text-xs font-bold text-[#EBCB8B] hover:bg-[#EBCB8B]/25 transition-colors text-center"
                >
                  <span>1. Pagar Setup / Módulo GMN</span>
                </a>
                <a
                  href={faturasGeradas.invoiceUrl}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#88C0D0] px-4 py-3 text-xs font-black text-[#242933] hover:bg-[#88C0D0]/90 transition-colors text-center"
                >
                  <span>2. Pagar Assinatura do Plano →</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 border-t border-[#3B4252]">
              <span className="text-[11px] text-[#D8DEE9]/60">
                🔒 Ambiente seguro integrado ao Asaas (Pix, Cartão ou Boleto).
              </span>
              <button
                type="submit"
                disabled={loading}
                className={`py-3.5 px-6 text-xs sm:text-sm disabled:opacity-50 ${OPCAO2_CLASSES.peachCta}`}
              >
                {loading ? (
                  <span>Abrindo Fatura no Asaas...</span>
                ) : (
                  <>
                    <span>Finalizar e Ir para o Pagamento</span>
                    <span>&rarr;</span>
                  </>
                )}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
