'use client';

// ==============================================================================
// PricingTiers — Nomenclatura Oficial & Ciclo de Faturamento Parametrizado
// Arquivo: components/landing/PricingTiers.tsx
// ==============================================================================

import React, { useState } from 'react';
import { BillingCycle } from '@/config/contact';
import { OPCAO2_CLASSES, OPCAO2_TOKENS } from '@/lib/theme-opcao2';
import CheckoutModal, {
  CheckoutCycleId,
  CheckoutTierId,
} from '@/components/landing/CheckoutModal';

export default function PricingTiers() {
  const [cycle, setCycle] = useState<BillingCycle>('annual');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState<CheckoutTierId>('tier_3');

  const mapBillingCycleToAsaas = (c: BillingCycle): CheckoutCycleId => {
    if (c === 'monthly') return 'MONTHLY';
    if (c === 'semiannual') return 'SEMIANNUALLY';
    return 'YEARLY';
  };

  const mapTierIdToCheckoutTier = (id: string): CheckoutTierId => {
    if (id === 'tier-2') return 'tier_2';
    if (id === 'tier-3') return 'tier_3';
    return 'tier_1';
  };

  const handleOpenCheckout = (tierId: string) => {
    setSelectedTier(mapTierIdToCheckoutTier(tierId));
    setCheckoutOpen(true);
  };

  const cycleLabels: Record<BillingCycle, string> = {
    monthly: 'MENSAL',
    semiannual: 'SEMESTRAL',
    annual: 'ANUAL',
  };

  const tiers = [
    {
      id: 'tier-1',
      name: 'Essencial',
      subtitle: 'Para profissionais autônomos que precisam eliminar faltas e automatizar o atendimento no WhatsApp.',
      pricing: {
        monthly: { price: '59,90', setup: '99,90 (Taxa única)', setupNote: 'Economize no plano anual' },
        semiannual: { price: '54,90', setup: '49,90 (50% OFF)', setupNote: 'Faturado semestralmente' },
        annual: { price: '49,90', yearlyTotal: '(R$ 598,80/ano)', setup: '0,00', setupNote: 'Economia total de R$ 219,90' },
      },
      isHighlight: false,
      ctaText: 'Ativar Plano Essencial',
      features: [
        'Subdomínio exclusivo (seunome.flowagenda.online)',
        'Robô de WhatsApp com validação de PIN de 6 dígitos',
        'Lembretes automáticos 2h antes (Anti-falta garantido)',
        'Página personalizada com suas cores e logo oficiais',
        'Slots de agendamento ágeis (15, 30, 45 e 60 min)',
        'Painel intuitivo com métricas de clientes',
        'Importação CSV auto-serviço (com prévia)',
      ],
    },
    {
      id: 'tier-2',
      name: 'Profissional',
      subtitle: 'Para negócios em expansão que exigem gestão de clientes, controle de intervalos e rotina organizada.',
      pricing: {
        monthly: { price: '99,90', setup: '149,90 (Taxa única)', setupNote: 'Economize no plano anual' },
        semiannual: { price: '89,90', setup: '74,90 (50% OFF)', setupNote: 'Faturado semestralmente' },
        annual: { price: '84,90', yearlyTotal: '(R$ 1.018,80/ano)', setup: '0,00', setupNote: 'Economia total de R$ 329,90' },
      },
      isHighlight: false,
      ctaText: 'Escolher Plano Profissional',
      features: [
        'Tudo do plano Essencial +',
        'Página institucional exclusiva com design focado em conversão',
        'Histórico completo de clientes e retornos no painel',
        'Intervalo automático entre atendimentos para manter sua rotina pontual',
        'Remoção de marcas externas (Marca Própria no agendamento)',
        'Transbordo prioritário para secretária ou recepção',
        'Importação CSV + anexos/histórico na ficha',
      ],
    },
    {
      id: 'tier-3',
      name: 'Autoridade',
      subtitle: 'Para negócios consolidados que querem domínio próprio, equipe sincronizada e nota máxima no Google.',
      pricing: {
        monthly: { price: '189,90', setup: '349,90 (Taxa única com implantação completa)', setupNote: 'Economize no plano anual' },
        semiannual: { price: '169,90', setup: '174,90 (50% OFF)', setupNote: 'Faturado semestralmente' },
        annual: { price: '159,90', yearlyTotal: '(R$ 1.918,80/ano)', setup: '0,00', setupNote: 'Economia total de R$ 709,90' },
      },
      isHighlight: true,
      badge: 'MAIS ESCOLHIDO • AGENDA + GOOGLE 5★',
      ctaText: 'Escolher Plano Autoridade',
      features: [
        'Tudo do plano Profissional +',
        'Domínio próprio exclusivo (.com.br)',
        'Otimização completa do Google Meu Negócio feita pela nossa equipe',
        'Robô automático de avaliações 5★ no Google após cada atendimento',
        'Vitrine de avaliações e fotos profissionais do seu espaço',
        'Suporte VIP e acompanhamento dedicado via WhatsApp',
        'Migração assistida da sua base atual',
      ],
    },
  ];

  return (
    <section className="w-full max-w-7xl mx-auto overflow-hidden py-16 px-4 sm:px-6 lg:px-8 text-[#ECEFF4] font-sans">

      {/* Topo / Header da Seção */}
      <div className="text-center max-w-3xl mx-auto space-y-4 mb-12 overflow-hidden">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D99B72]/45 bg-[#FCE9D8]/10 px-4 py-1.5 text-xs font-semibold text-[#FCE9D8]">
          <span className="h-2 w-2 rounded-full bg-[#F4D3B8] animate-pulse" />
          Previsibilidade Total • Sem Taxas Ocultas
        </div>

        <h2
          className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#ECEFF4]"
          style={{ fontFamily: OPCAO2_TOKENS.typography.display }}
        >
          Planos transparentes para acelerar seu negócio local
        </h2>

        <p className="text-sm sm:text-base text-[#D8DEE9]/75 leading-relaxed max-w-2xl mx-auto">
          Economize tempo no WhatsApp e elimine faltas. Escolha o ciclo ideal para sua empresa:
        </p>

        {/* 1. SELETOR DE CICLO (SEGMENTED PILL TOGGLE) */}
        <div className="pt-4 flex items-center justify-center overflow-hidden">
          <div className="inline-flex flex-wrap items-center justify-center rounded-2xl bg-[#2B313D] p-1.5 border border-[#4C566A]/70 shadow-inner gap-1">
            <button
              type="button"
              onClick={() => setCycle('monthly')}
              className={`rounded-xl px-4 sm:px-5 py-2 text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${cycle === 'monthly'
                ? 'bg-[#3B4252] text-[#FCE9D8] shadow-sm border border-[#D99B72]/50'
                : 'text-[#D8DEE9]/65 hover:text-[#ECEFF4]'
                }`}
            >
              Mensal
            </button>

            <button
              type="button"
              onClick={() => setCycle('semiannual')}
              className={`rounded-xl px-4 sm:px-5 py-2 text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${cycle === 'semiannual'
                ? 'bg-[#3B4252] text-[#FCE9D8] shadow-sm border border-[#D99B72]/50'
                : 'text-[#D8DEE9]/65 hover:text-[#ECEFF4]'
                }`}
            >
              Semestral
            </button>

            <button
              type="button"
              onClick={() => setCycle('annual')}
              className={`flex items-center gap-2 rounded-xl px-4 sm:px-6 py-2 text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${cycle === 'annual'
                ? 'border border-[#D99B72] bg-gradient-to-r from-[#FCE9D8] to-[#F4D3B8] text-[#2E3440] shadow-md scale-102'
                : 'text-[#D8DEE9]/65 hover:text-[#ECEFF4]'
                }`}
            >
              <span>Anual</span>
              <span className="rounded-full bg-[#2E3440] text-[#FCE9D8] px-2.5 py-0.5 text-[10px] font-bold uppercase shadow-xs">
                SETUP 100% GRÁTIS + 2 MESES OFF
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Grade com 3 Cards Responsivos Fixos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch overflow-hidden">
        {tiers.map((tier) => {
          const currentPlan = tier.pricing[cycle];
          const isAnnual = cycle === 'annual';

          return (
            <div
              key={tier.id}
              className={`relative flex flex-col justify-between rounded-3xl p-6 sm:p-8 transition-all duration-300 overflow-hidden ${tier.isHighlight
                ? 'bg-gradient-to-b from-[#3B4252] via-[#323946] to-[#2B313D] border-2 border-[#D99B72] shadow-2xl shadow-[#FCE9D8]/10 lg:-translate-y-2'
                : 'bg-gradient-to-b from-[#323946] to-[#282E3A] border border-[#4C566A]/80 shadow-xl hover:border-[#D99B72]/60'
                }`}
            >
              {/* Badge Superior para Tier 3 */}
              {tier.isHighlight && tier.badge && (
                <div className="absolute top-0 right-0 left-0 bg-gradient-to-r from-[#FCE9D8] to-[#F4D3B8] py-1.5 text-center text-[10px] font-black uppercase tracking-wider text-[#2E3440] shadow-md">
                  {tier.badge}
                </div>
              )}

              {/* Informações Principais */}
              <div className={`space-y-4 ${tier.isHighlight ? 'pt-3' : ''}`}>
                <div>
                  <h3
                    className="text-xl sm:text-2xl font-bold text-[#ECEFF4]"
                    style={{ fontFamily: OPCAO2_TOKENS.typography.display }}
                  >
                    {tier.name}
                  </h3>
                  <p className="text-xs text-[#F4D3B8] font-medium mt-1 leading-relaxed">{tier.subtitle}</p>
                </div>

                {/* Bloco de Preço Parametrizado */}
                <div className="pt-2 pb-4 border-b border-[#4C566A]/60">
                  <div className="flex items-baseline gap-1 tabular-nums">
                    <span className="text-sm font-semibold text-[#D8DEE9]/65">R$</span>
                    <span className="text-4xl sm:text-5xl font-black text-[#ECEFF4] tracking-tight tabular-nums">
                      {currentPlan.price}
                    </span>
                    <span className="text-xs font-semibold text-[#D8DEE9]/65">/mês</span>
                    {isAnnual && (currentPlan as any).yearlyTotal && (
                      <span className="text-[11px] font-mono text-[#A3BE8C] ml-1.5 font-bold tabular-nums">
                        {(currentPlan as any).yearlyTotal}
                      </span>
                    )}
                  </div>

                  {/* Ancoragem de Setup */}
                  <div className="mt-3 rounded-xl bg-[#272D38]/90 p-3 border border-[#4C566A]/60 text-xs space-y-1">
                    <div className="flex items-center justify-between text-[#D8DEE9]/75 gap-2">
                      <span>Taxa de Implantação / Setup:</span>
                      {isAnnual ? (
                        <span className="text-[#A3BE8C] font-black uppercase text-[11px] bg-[#A3BE8C]/20 px-2 py-0.5 rounded border border-[#A3BE8C]/30 whitespace-nowrap">
                          R$ 0,00 [SETUP GRÁTIS]
                        </span>
                      ) : (
                        <span className="font-mono text-[#EBCB8B] font-bold tabular-nums whitespace-nowrap">
                          R$ {currentPlan.setup}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-[#D8DEE9]/55 text-right font-medium">
                      {currentPlan.setupNote}
                    </div>
                  </div>
                </div>

                {/* Lista de Recursos */}
                <div className="space-y-3 pt-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#D8DEE9]/60">
                    O que você recebe:
                  </p>
                  <ul className="space-y-2.5 text-xs sm:text-sm text-[#D8DEE9]">
                    {tier.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="h-5 w-5 rounded-full bg-[#A3BE8C]/20 text-[#A3BE8C] flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                          ✓
                        </span>
                        <span className="leading-tight">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Botão de Chamada para Ação (CTA) */}
              <div className="pt-8">
                <button
                  type="button"
                  onClick={() => handleOpenCheckout(tier.id)}
                  className={
                    tier.isHighlight
                      ? `w-full py-3.5 px-4 text-xs sm:text-sm ${OPCAO2_CLASSES.peachCta}`
                      : 'w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 px-4 text-xs sm:text-sm font-bold transition-all duration-200 shadow-lg text-center cursor-pointer bg-[#3B4252] text-[#ECEFF4] hover:bg-[#434C5E] border border-[#D99B72]/45 whitespace-nowrap'
                  }
                >
                  <span>{tier.ctaText}</span>
                  <span>&rarr;</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selo de Segurança e Confiança Asaas */}
      <div className="mt-12 rounded-2xl border border-[#D99B72]/35 bg-gradient-to-r from-[#323946] to-[#2B313D] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#D8DEE9]/85 shadow-md">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#88C0D0]/10 border border-[#88C0D0]/30 text-[#88C0D0] font-bold">
            🛡️
          </div>
          <div>
            <p className="font-bold text-[#ECEFF4]">Processamento 100% Seguro via Asaas IP S.A.</p>
            <p className="text-[11px] text-[#D8DEE9]/60">Criptografia bancária de ponta a ponta. Pix com confirmação em tempo real e cartão de crédito.</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-[11px] font-mono text-[#A3BE8C]">
          <span>✓ Sem Fidelidade</span>
          <span>✓ Cancele Quando Quiser</span>
          <span>✓ Ativação Imediata</span>
        </div>
      </div>

      {/* Bloco de Quebra de Objeção — Migração de Base */}
      <div className="mt-10 rounded-2xl border border-[#D99B72]/35 bg-[#242933] p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl space-y-1.5">
            <span className="inline-flex items-center rounded-full border border-[#D99B72]/40 bg-[#FCE9D8]/10 px-3 py-0.5 text-[11px] font-bold text-[#F4D3B8] whitespace-nowrap">
              Migração Sem Atritos
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-[#ECEFF4]">
              Já usa outro sistema? Traga sua base sem perder nada
            </h3>
            <p className="text-xs sm:text-sm text-[#D8DEE9]/80 leading-relaxed">
              Importe seus clientes via <strong>CSV com prévia</strong> antes de gravar, anexe <strong>histórico e exames na ficha</strong> com segurança e conte com <strong>migração assistida</strong> no plano Autoridade / Anual.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold tabular-nums">
            <span className="rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-2 text-[#88C0D0] whitespace-nowrap">
              ✓ CSV com Dry-Run
            </span>
            <span className="rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-2 text-[#A3BE8C] whitespace-nowrap">
              ✓ Anexos Privados (LGPD)
            </span>
          </div>
        </div>
      </div>

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        initialTier={selectedTier}
        initialCycle={mapBillingCycleToAsaas(cycle)}
      />
    </section>
  );
}
