/**
 * ==============================================================================
 * FlowAgenda — Sistema Estético Unificado (Opção 2: Pêssego / Damasco Suave)
 * Arquivo: lib/theme-opcao2.ts
 * ==============================================================================
 * Centraliza tokens, tipografia e classes reutilizáveis entre Landing Page,
 * Vitrine Pública (/demo, /p/[slug]) e Painel do Lojista (/demo/painel, /dashboard).
 */

export const OPCAO2_TOKENS = {
  typography: {
    display: "'Fraunces', Georgia, 'Times New Roman', serif",
    sans: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
  },
  surfaces: {
    darkBase: '#2E3440',
    darkBaseEnd: '#262C37',
    darkPanel: '#3B4252',
    darkBorder: '#4C566A',
    lightBase: '#ECEFF4',
    lightCard: '#FFFFFF',
    lightBorder: '#D8DEE9',
  },
  peach: {
    gradientFrom: '#FCE9D8',
    gradientTo: '#F4D3B8',
    sandFrom: '#FBF2E8',
    sandTo: '#F3EAD8',
    ivoryCard: '#FFFDF9',
    border: '#D99B72',
    sandBorder: '#DFD2BA',
    terracotta: '#C25E2E',
    copper: '#B45309',
    darkInk: '#2E3440',
    mutedInk: '#4C566A',
  },
} as const;

export const OPCAO2_CLASSES = {
  darkPageShell:
    'bg-gradient-to-b from-[#2E3440] to-[#262C37] text-[#ECEFF4] antialiased',
  peachCta:
    'inline-flex items-center justify-center gap-2 rounded-full border border-[#D99B72] bg-gradient-to-r from-[#FCE9D8] to-[#F4D3B8] px-4 py-2 text-xs font-bold text-[#2E3440] shadow-sm hover:brightness-[0.98] active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap shrink-0',
  peachCtaLg:
    'min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full border border-[#D99B72] bg-gradient-to-r from-[#FCE9D8] to-[#F4D3B8] px-7 py-3.5 text-sm font-bold text-[#2E3440] shadow-md hover:brightness-[0.98] active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap',
  darkButton:
    'inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#4C566A] bg-[#2E3440] px-3 py-1.5 text-xs font-semibold text-[#ECEFF4] hover:bg-[#3B4252] transition-colors cursor-pointer whitespace-nowrap',
  kanbanColumn:
    'rounded-2xl border border-[#DFD2BA] bg-gradient-to-b from-[#FBF2E8] to-[#F3EAD8] p-3.5 space-y-3 shadow-sm',
  kanbanCard:
    'rounded-xl border border-[#E5D5C3] bg-[#FFFDF9] p-3 space-y-2.5 shadow-sm text-[#2E3440]',
  agendaRow:
    'rounded-2xl border border-[#DFD2BA] bg-gradient-to-b from-[#FBF2E8] to-[#F3EAD8] px-4 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm',
} as const;
