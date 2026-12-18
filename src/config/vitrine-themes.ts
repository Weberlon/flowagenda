export type VitrineThemeId =
  | 'damasco-editorial'
  | 'salvia-organico'
  | 'grafite-ambar'
  | 'marinho-clinico'
  | 'caramelo-acolhedor'
  | 'lavanda-serena'
  | 'terracota-oliva'
  | 'rosa-champanhe';

export type VitrinePhotoSet = 'set-a' | 'set-b' | 'set-c' | 'set-d' | 'set-e' | 'set-f';

export interface VitrineConfig {
  themeId?: VitrineThemeId;
  photoSet?: VitrinePhotoSet;
  customHeroUrl?: string;
  customLogoUrl?: string;
  customEstruturaUrls?: string[];
  customEquipeUrls?: string[];
  customHeadline?: string;
  accentColor?: string;
}

export interface VitrineThemePreset {
  id: VitrineThemeId;
  nome: string;
  descricao: string;
  bgPage: string;
  bgSurface: string;
  bgMuted: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  accentBg: string;
  accentText: string;
  ctaClass: string;
  fontHeading: string;
  fontBody: string;
}

export const VITRINE_THEMES: Record<VitrineThemeId, VitrineThemePreset> = {
  'damasco-editorial': {
    id: 'damasco-editorial',
    nome: 'Damasco Editorial',
    descricao: 'Marfim/Areia + Pêssego/Damasco e Terracota (Fraunces + Plus Jakarta Sans)',
    bgPage: 'bg-[#FAF3EC]',
    bgSurface: 'bg-[#FFFDF9]',
    bgMuted: 'bg-[#FCE9D8]',
    textPrimary: 'text-[#2E241D]',
    textSecondary: 'text-[#5C4B3E]',
    border: 'border-[#E5D4C3]',
    accentBg: 'bg-[#C25E2E]',
    accentText: 'text-[#C25E2E]',
    ctaClass:
      'bg-gradient-to-r from-[#FCE9D8] to-[#F4D3B8] text-[#2E241D] border border-[#C87D55] hover:brightness-95',
    fontHeading: 'font-serif',
    fontBody: 'font-sans',
  },
  'salvia-organico': {
    id: 'salvia-organico',
    nome: 'Sálvia Orgânico',
    descricao: 'Off-white/Linho + Verde-sálvia e Dourado fosco (Cormorant + DM Sans)',
    bgPage: 'bg-[#F5F7F4]',
    bgSurface: 'bg-[#FFFFFF]',
    bgMuted: 'bg-[#E5ECE4]',
    textPrimary: 'text-[#1F2D24]',
    textSecondary: 'text-[#4A5D50]',
    border: 'border-[#D1DDD3]',
    accentBg: 'bg-[#3E6E4E]',
    accentText: 'text-[#3E6E4E]',
    ctaClass:
      'bg-[#3E6E4E] text-[#FFFFFF] border border-[#2F573C] hover:bg-[#335C41]',
    fontHeading: 'font-serif',
    fontBody: 'font-sans',
  },
  'grafite-ambar': {
    id: 'grafite-ambar',
    nome: 'Grafite & Âmbar',
    descricao: 'Carvão/Ardósia + Âmbar/Cobre com alto contraste (Space Grotesk + Inter)',
    bgPage: 'bg-[#1D2129]',
    bgSurface: 'bg-[#262B36]',
    bgMuted: 'bg-[#323846]',
    textPrimary: 'text-[#F4F6FA]',
    textSecondary: 'text-[#CBD2E0]',
    border: 'border-[#3E4656]',
    accentBg: 'bg-[#D99B72]',
    accentText: 'text-[#F4D3B8]',
    ctaClass:
      'bg-gradient-to-r from-[#EBCB8B] to-[#D99B72] text-[#1D2129] border border-[#D99B72] hover:brightness-95',
    fontHeading: 'font-sans',
    fontBody: 'font-sans',
  },
  'marinho-clinico': {
    id: 'marinho-clinico',
    nome: 'Marinho Clínico',
    descricao: 'Branco/Gelo + Azul-marinho/Petróleo e Ciano (Lora + Plus Jakarta Sans)',
    bgPage: 'bg-[#F4F8FB]',
    bgSurface: 'bg-[#FFFFFF]',
    bgMuted: 'bg-[#E3EEF6]',
    textPrimary: 'text-[#14283C]',
    textSecondary: 'text-[#435B73]',
    border: 'border-[#C9DCEB]',
    accentBg: 'bg-[#1E4E79]',
    accentText: 'text-[#1E4E79]',
    ctaClass:
      'bg-[#1E4E79] text-[#FFFFFF] border border-[#163B5C] hover:bg-[#173F63]',
    fontHeading: 'font-serif',
    fontBody: 'font-sans',
  },
  'caramelo-acolhedor': {
    id: 'caramelo-acolhedor',
    nome: 'Caramelo Acolhedor',
    descricao: 'Creme amendoado + Mogno suave e Oliva (Playfair + Nunito Sans)',
    bgPage: 'bg-[#FBF5EC]',
    bgSurface: 'bg-[#FFFDF9]',
    bgMuted: 'bg-[#F3E4D0]',
    textPrimary: 'text-[#362417]',
    textSecondary: 'text-[#6A4F3B]',
    border: 'border-[#E2CCB3]',
    accentBg: 'bg-[#8F4A28]',
    accentText: 'text-[#8F4A28]',
    ctaClass:
      'bg-[#8F4A28] text-[#FFFDF9] border border-[#733A1E] hover:bg-[#7A3E21]',
    fontHeading: 'font-serif',
    fontBody: 'font-sans',
  },
  'lavanda-serena': {
    id: 'lavanda-serena',
    nome: 'Lavanda Serena',
    descricao: 'Branco névoa + Lavanda suave e Ameixa (Fraunces + Plus Jakarta Sans)',
    bgPage: 'bg-[#F7F5FA]',
    bgSurface: 'bg-[#FFFFFF]',
    bgMuted: 'bg-[#ECE6F5]',
    textPrimary: 'text-[#271F36]',
    textSecondary: 'text-[#564B6B]',
    border: 'border-[#DDD3EC]',
    accentBg: 'bg-[#6A4C93]',
    accentText: 'text-[#6A4C93]',
    ctaClass:
      'bg-[#6A4C93] text-[#FFFFFF] border border-[#563D78] hover:bg-[#5B417F]',
    fontHeading: 'font-serif',
    fontBody: 'font-sans',
  },
  'terracota-oliva': {
    id: 'terracota-oliva',
    nome: 'Terracota & Oliva',
    descricao: 'Areia quente + Oliva profundo e Terracota (Cormorant + DM Sans)',
    bgPage: 'bg-[#F6F4EE]',
    bgSurface: 'bg-[#FFFDF9]',
    bgMuted: 'bg-[#E8E4D5]',
    textPrimary: 'text-[#282B20]',
    textSecondary: 'text-[#555A47]',
    border: 'border-[#D7D2BE]',
    accentBg: 'bg-[#5A6B47]',
    accentText: 'text-[#5A6B47]',
    ctaClass:
      'bg-[#5A6B47] text-[#FFFFFF] border border-[#475538] hover:bg-[#4E5D3D]',
    fontHeading: 'font-serif',
    fontBody: 'font-sans',
  },
  'rosa-champanhe': {
    id: 'rosa-champanhe',
    nome: 'Rosa Champanhe',
    descricao: 'Champanhe claro + Rosé queimado e Dourado (Playfair + Plus Jakarta Sans)',
    bgPage: 'bg-[#FCF6F5]',
    bgSurface: 'bg-[#FFFFFF]',
    bgMuted: 'bg-[#F7E5E2]',
    textPrimary: 'text-[#362224]',
    textSecondary: 'text-[#6B4A4D]',
    border: 'border-[#EBD0CC]',
    accentBg: 'bg-[#B35C65]',
    accentText: 'text-[#B35C65]',
    ctaClass:
      'bg-[#B35C65] text-[#FFFFFF] border border-[#964951] hover:bg-[#9E4F57]',
    fontHeading: 'font-serif',
    fontBody: 'font-sans',
  },
};

export function resolverVitrineTheme(themeId?: string | null): VitrineThemePreset {
  if (themeId && themeId in VITRINE_THEMES) {
    return VITRINE_THEMES[themeId as VitrineThemeId];
  }
  return VITRINE_THEMES['damasco-editorial'];
}
