'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { createClient } from '@/utils/supabase/client';
import { FichaHistoricoItem, MarcadorEstetico, VistaMapaEstetico } from '@/types/niche';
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
  Eye,
  EyeOff,
  SlidersHorizontal,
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

const VISTAS: { id: VistaMapaEstetico; label: string }[] = [
  { id: 'facial', label: 'Facial' },
  { id: 'sobrancelhas', label: 'Sobrancelhas (Visagismo)' },
  { id: 'corporal_frente', label: 'Corporal (Frente)' },
  { id: 'corporal_costas', label: 'Corporal (Costas)' },
];

const REGIOES_FACIAIS = [
  'Frontal',
  'Glabela',
  'Região Periorbital',
  'Malar / Zigomático',
  'Sulco Nasolabial',
  'Lábios / Perioral',
  'Mento / Mandíbula',
  'Ponto Personalizado',
] as const;

const REGIOES_SOBRANCELHAS = [
  'Início / Cabeça (Direita)',
  'Corpo / Arco (Direito)',
  'Ponto Alto (Direito)',
  'Cauda (Direita)',
  'Início / Cabeça (Esquerda)',
  'Corpo / Arco (Esquerdo)',
  'Ponto Alto (Esquerdo)',
  'Cauda (Esquerda)',
  'Glabela / Entre-sobrancelhas',
  'Pálpebra Superior / Epilação',
  'Ponto Personalizado',
] as const;

const REGIOES_CORPORAIS = [
  'Abdômen',
  'Flancos',
  'Glúteos',
  'Coxas',
  'Braços',
  'Dorso / Costas',
  'Ponto Personalizado',
] as const;

function inferirRegiaoPorCoordenada(vista: VistaMapaEstetico, x: number, y: number): string {
  if (vista === 'sobrancelhas') {
    if (y > 54) return 'Pálpebra Superior / Epilação';
    if (x >= 44 && x <= 56) return 'Glabela / Entre-sobrancelhas';
    if (x < 44) {
      if (x < 24) return 'Cauda (Direita)';
      if (x < 33) return 'Ponto Alto (Direito)';
      if (x < 39) return 'Corpo / Arco (Direito)';
      return 'Início / Cabeça (Direita)';
    }
    if (x > 76) return 'Cauda (Esquerda)';
    if (x > 67) return 'Ponto Alto (Esquerda)';
    if (x > 61) return 'Corpo / Arco (Esquerdo)';
    return 'Início / Cabeça (Esquerda)';
  }
  if (vista !== 'facial') {
    return 'Ponto Personalizado';
  }
  if (y < 30 && x >= 28 && x <= 72) return 'Frontal';
  if (y >= 30 && y < 40 && x >= 42 && x <= 58) return 'Glabela';
  if (y >= 34 && y < 46 && (x < 42 || x > 58)) return 'Região Periorbital';
  if (y >= 44 && y < 58 && (x < 41 || x > 59)) return 'Malar / Zigomático';
  if (y >= 52 && y < 65 && ((x >= 38 && x < 45) || (x > 55 && x <= 62))) return 'Sulco Nasolabial';
  if (y >= 56 && y < 67 && x >= 41 && x <= 59) return 'Lábios / Perioral';
  if (y >= 67 && y <= 82 && x >= 34 && x <= 66) return 'Mento / Mandíbula';
  return 'Ponto Personalizado';
}

function AestheticSvgSilhouette({
  vista,
  showGuides,
}: {
  vista: VistaMapaEstetico;
  showGuides: boolean;
}) {
  if (vista === 'facial') {
    return (
      <svg
        viewBox="0 0 240 288"
        className="w-full h-full select-none pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="nordFaceGlow" cx="50%" cy="42%" r="52%">
            <stop offset="0%" stopColor="#3B4252" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#2E3440" stopOpacity="0.92" />
          </radialGradient>
        </defs>

        {/* Contorno anatômico da cabeça, mandíbula e pescoço */}
        <path
          d="M120 22 C76 22, 54 56, 54 104 C54 128, 58 152, 68 172 C80 194, 98 214, 120 214 C142 214, 160 194, 172 172 C182 152, 186 128, 186 104 C186 56, 164 22, 120 22 Z"
          fill="url(#nordFaceGlow)"
          stroke="#88C0D0"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />

        {/* Pescoço e trapézio sutil */}
        <path
          d="M93 200 C93 224, 88 246, 75 266"
          fill="none"
          stroke="#88C0D0"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M147 200 C147 224, 152 246, 165 266"
          fill="none"
          stroke="#88C0D0"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Linha capilar superior / testa */}
        <path
          d="M64 90 C65 56, 86 42, 120 42 C154 42, 175 56, 176 90"
          fill="none"
          stroke="#88C0D0"
          strokeWidth="1.25"
          strokeOpacity="0.85"
          strokeLinecap="round"
        />

        {/* Orelhas (esquerda e direita) */}
        <path
          d="M54 114 C46 112, 43 124, 46 138 C48 148, 53 153, 58 150"
          fill="#2E3440"
          stroke="#88C0D0"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M52 122 C49 127, 49 136, 53 142"
          fill="none"
          stroke="#81A1C1"
          strokeWidth="0.9"
          strokeOpacity="0.7"
          strokeLinecap="round"
        />
        <path
          d="M186 114 C194 112, 197 124, 194 138 C192 148, 187 153, 182 150"
          fill="#2E3440"
          stroke="#88C0D0"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M188 122 C191 127, 191 136, 187 142"
          fill="none"
          stroke="#81A1C1"
          strokeWidth="0.9"
          strokeOpacity="0.7"
          strokeLinecap="round"
        />

        {/* Sobrancelhas anatômicas */}
        <path
          d="M73 102 Q89 91 110 98 Q101 102 75 104 Z"
          fill="none"
          stroke="#88C0D0"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <path
          d="M167 102 Q151 91 130 98 Q139 102 165 104 Z"
          fill="none"
          stroke="#88C0D0"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />

        {/* Olhos, pálpebras, íris e pupila */}
        <path
          d="M77 115 Q92 106 107 115 Q92 122 77 115 Z"
          fill="#242933"
          stroke="#88C0D0"
          strokeWidth="1.25"
        />
        <circle cx="92" cy="114.5" r="4.6" fill="none" stroke="#88C0D0" strokeWidth="1.1" />
        <circle cx="92" cy="114.5" r="1.8" fill="#88C0D0" />
        <path
          d="M79 111 Q92 104 105 111"
          fill="none"
          stroke="#81A1C1"
          strokeWidth="0.8"
          strokeOpacity="0.65"
        />

        <path
          d="M133 115 Q148 106 163 115 Q148 122 133 115 Z"
          fill="#242933"
          stroke="#88C0D0"
          strokeWidth="1.25"
        />
        <circle cx="148" cy="114.5" r="4.6" fill="none" stroke="#88C0D0" strokeWidth="1.1" />
        <circle cx="148" cy="114.5" r="1.8" fill="#88C0D0" />
        <path
          d="M135 111 Q148 104 161 111"
          fill="none"
          stroke="#81A1C1"
          strokeWidth="0.8"
          strokeOpacity="0.65"
        />

        {/* Nariz (ponte, ponta e asas nasais) */}
        <path
          d="M114 103 C114 120, 113 134, 110 144"
          fill="none"
          stroke="#81A1C1"
          strokeWidth="1"
          strokeOpacity="0.7"
          strokeLinecap="round"
        />
        <path
          d="M126 103 C126 120, 127 134, 130 144"
          fill="none"
          stroke="#81A1C1"
          strokeWidth="1"
          strokeOpacity="0.7"
          strokeLinecap="round"
        />
        <path
          d="M107 145 C105 149, 109 152, 114 150 C117 153, 123 153, 126 150 C131 152, 135 149, 133 145"
          fill="none"
          stroke="#88C0D0"
          strokeWidth="1.3"
          strokeLinecap="round"
        />

        {/* Filtro labial */}
        <path
          d="M117 154 Q118 160 116 164 M123 154 Q122 160 124 164"
          fill="none"
          stroke="#81A1C1"
          strokeWidth="0.8"
          strokeOpacity="0.55"
          strokeLinecap="round"
        />

        {/* Lábios (arco do cupido e lábio inferior) */}
        <path
          d="M97 170 Q109 164 116 167 Q120 169 124 167 Q131 164 143 170 Q131 173 120 172 Q109 173 97 170 Z"
          fill="none"
          stroke="#88C0D0"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <path
          d="M101 172 Q120 183 139 172"
          fill="none"
          stroke="#88C0D0"
          strokeWidth="1.25"
          strokeLinecap="round"
        />

        {/* Linhas guias anatômicas discretas */}
        {showGuides && (
          <g stroke="#81A1C1" strokeOpacity="0.4" strokeDasharray="3 3" strokeWidth="0.95" fill="none">
            {/* Eixo vertical de simetria */}
            <line x1="120" y1="26" x2="120" y2="212" strokeOpacity="0.28" strokeDasharray="2 4" />
            {/* Região Frontal */}
            <path d="M72 74 Q120 65 168 74" />
            <path d="M76 58 Q74 75 72 90" />
            <path d="M164 58 Q166 75 168 90" />
            {/* Glabela */}
            <ellipse cx="120" cy="100" rx="13" ry="11" />
            {/* Região Periorbital */}
            <path d="M70 118 Q64 115 69 108" />
            <path d="M170 118 Q176 115 171 108" />
            {/* Malar / Zigomático */}
            <path d="M72 128 C72 146, 86 158, 102 152 C108 148, 108 134, 98 128 C88 123, 76 123, 72 128 Z" />
            <path d="M168 128 C168 146, 154 158, 138 152 C132 148, 132 134, 142 128 C152 123, 164 123, 168 128 Z" />
            {/* Sulco Nasolabial */}
            <path d="M107 148 Q95 164 92 184" />
            <path d="M133 148 Q145 164 148 184" />
            {/* Mento / Mandíbula */}
            <path d="M98 208 Q120 186 142 208" />
            <path d="M74 166 Q84 188 100 198" />
            <path d="M166 166 Q156 188 140 198" />
          </g>
        )}
      </svg>
    );
  }

  if (vista === 'sobrancelhas') {
    return (
      <svg
        viewBox="0 0 240 288"
        className="w-full h-full select-none pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="nordBrowGlow" cx="50%" cy="46%" r="55%">
            <stop offset="0%" stopColor="#3B4252" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#2E3440" stopOpacity="0.94" />
          </radialGradient>
        </defs>

        {/* Moldura anatômica do terço superior/médio da face */}
        <path
          d="M20 90 C22 44, 62 24, 120 24 C178 24, 218 44, 220 90 L220 236 C206 254, 176 266, 120 266 C64 266, 34 254, 20 236 Z"
          fill="url(#nordBrowGlow)"
          stroke="#4C566A"
          strokeWidth="1.2"
        />

        {/* Sobrancelha Direita (lado esquerdo do visor) com arco anatômico */}
        <path
          d="M104 126 C94 124, 80 112, 66 112 C52 112, 38 122, 28 134 C38 128, 52 122, 66 121 C80 121, 93 132, 103 134 C105 132, 106 128, 104 126 Z"
          fill="#88C0D0"
          fillOpacity="0.14"
          stroke="#88C0D0"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Fios sutis na sobrancelha direita */}
        <path
          d="M98 132 L101 126 M90 130 L94 123 M82 127 L86 119 M73 123 L78 115 M64 120 L68 113 M54 121 L57 115 M43 125 L46 120"
          stroke="#88C0D0"
          strokeOpacity="0.45"
          strokeWidth="0.8"
          strokeLinecap="round"
        />

        {/* Sobrancelha Esquerda (lado direito do visor) com arco anatômico */}
        <path
          d="M136 126 C146 124, 160 112, 174 112 C188 112, 202 122, 212 134 C202 128, 188 122, 174 121 C160 121, 147 132, 137 134 C135 132, 134 128, 136 126 Z"
          fill="#88C0D0"
          fillOpacity="0.14"
          stroke="#88C0D0"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Fios sutis na sobrancelha esquerda */}
        <path
          d="M142 132 L139 126 M150 130 L146 123 M158 127 L154 119 M167 123 L162 115 M176 120 L172 113 M186 121 L183 115 M197 125 L194 120"
          stroke="#88C0D0"
          strokeOpacity="0.45"
          strokeWidth="0.8"
          strokeLinecap="round"
        />

        {/* Olhos em close-up (referência para ponto inicial, ponto alto e cauda) */}
        <path
          d="M44 162 Q71 146 98 162 Q71 174 44 162 Z"
          fill="#242933"
          stroke="#88C0D0"
          strokeWidth="1.35"
        />
        <circle cx="71" cy="161" r="8.5" fill="none" stroke="#88C0D0" strokeWidth="1.1" />
        <circle cx="71" cy="161" r="3.4" fill="#88C0D0" />
        <path
          d="M47 154 Q71 141 96 154"
          fill="none"
          stroke="#81A1C1"
          strokeWidth="0.85"
          strokeOpacity="0.65"
        />

        <path
          d="M142 162 Q169 146 196 162 Q169 174 142 162 Z"
          fill="#242933"
          stroke="#88C0D0"
          strokeWidth="1.35"
        />
        <circle cx="169" cy="161" r="8.5" fill="none" stroke="#88C0D0" strokeWidth="1.1" />
        <circle cx="169" cy="161" r="3.4" fill="#88C0D0" />
        <path
          d="M144 154 Q169 141 193 154"
          fill="none"
          stroke="#81A1C1"
          strokeWidth="0.85"
          strokeOpacity="0.65"
        />

        {/* Ponte nasal e base nasal (referência de visagismo) */}
        <path
          d="M108 134 C108 166, 105 198, 101 218"
          fill="none"
          stroke="#81A1C1"
          strokeWidth="1.1"
          strokeOpacity="0.7"
          strokeLinecap="round"
        />
        <path
          d="M132 134 C132 166, 135 198, 139 218"
          fill="none"
          stroke="#81A1C1"
          strokeWidth="1.1"
          strokeOpacity="0.7"
          strokeLinecap="round"
        />
        <path
          d="M95 220 C93 226, 99 231, 108 228 C115 233, 125 233, 132 228 C141 231, 147 226, 145 220"
          fill="none"
          stroke="#88C0D0"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Linhas guias de Visagismo (Início, Ponto Alto, Cauda e Simetria) */}
        {showGuides && (
          <g stroke="#81A1C1" strokeOpacity="0.45" strokeDasharray="3 3" strokeWidth="0.95" fill="none">
            {/* Eixo central */}
            <line x1="120" y1="32" x2="120" y2="256" strokeOpacity="0.35" strokeDasharray="2 4" />
            {/* Nivelamento horizontal de base e topo */}
            <line x1="26" y1="112" x2="214" y2="112" strokeOpacity="0.3" />
            <line x1="26" y1="134" x2="214" y2="134" strokeOpacity="0.3" />
            {/* Início da sobrancelha (aba nasal -> canto interno) */}
            <line x1="103" y1="224" x2="103" y2="96" />
            <line x1="137" y1="224" x2="137" y2="96" />
            {/* Ponto alto (aba nasal -> borda externa da íris) */}
            <line x1="103" y1="224" x2="62" y2="92" />
            <line x1="137" y1="224" x2="178" y2="92" />
            {/* Cauda / final (aba nasal -> canto externo do olho) */}
            <line x1="103" y1="224" x2="25" y2="122" />
            <line x1="137" y1="224" x2="215" y2="122" />
          </g>
        )}
      </svg>
    );
  }

  if (vista === 'corporal_frente') {
    return (
      <svg
        viewBox="0 0 240 288"
        className="w-full h-full select-none pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="nordBodyFrontGlow" cx="50%" cy="38%" r="55%">
            <stop offset="0%" stopColor="#3B4252" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#2E3440" stopOpacity="0.92" />
          </radialGradient>
        </defs>

        {/* Cabeça e pescoço anatômicos */}
        <path
          d="M120 14 C108 14, 102 23, 103 34 C104 43, 111 49, 120 49 C129 49, 136 43, 137 34 C138 23, 132 14, 120 14 Z"
          fill="url(#nordBodyFrontGlow)"
          stroke="#88C0D0"
          strokeWidth="1.5"
        />
        {/* Silhueta corporal anatômica frontal com curvas naturais */}
        <path
          d="M111 48 C111 54, 107 58, 96 61 C82 64, 72 69, 68 82 C62 102, 56 124, 53 144 C52 150, 58 153, 62 147 C68 130, 74 106, 80 86 C83 96, 85 112, 83 128 C80 142, 74 156, 76 174 C78 194, 83 228, 86 266 C87 271, 98 271, 100 266 C104 232, 109 198, 115 174 C117 169, 123 169, 125 174 C131 198, 136 232, 140 266 C142 271, 153 271, 154 266 C157 228, 162 194, 164 174 C166 156, 160 142, 157 128 C155 112, 157 96, 160 86 C166 106, 172 130, 178 147 C182 153, 188 150, 187 144 C184 124, 178 102, 172 82 C168 69, 158 64, 144 61 C133 58, 129 54, 129 48"
          fill="url(#nordBodyFrontGlow)"
          stroke="#88C0D0"
          strokeWidth="1.55"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {/* Clavícula e linha peitoral */}
        <path
          d="M92 66 Q106 72 120 69 Q134 72 148 66"
          fill="none"
          stroke="#81A1C1"
          strokeWidth="1"
          strokeOpacity="0.65"
          strokeLinecap="round"
        />
        <path
          d="M88 94 Q103 102 117 95 M123 95 Q137 102 152 94"
          fill="none"
          stroke="#81A1C1"
          strokeWidth="0.95"
          strokeOpacity="0.55"
          strokeLinecap="round"
        />
        {/* Umbigo */}
        <circle cx="120" cy="134" r="1.6" fill="#88C0D0" fillOpacity="0.7" />

        {showGuides && (
          <g stroke="#81A1C1" strokeOpacity="0.38" strokeDasharray="3 3" strokeWidth="0.9" fill="none">
            <line x1="120" y1="50" x2="120" y2="170" strokeDasharray="2 4" />
            <ellipse cx="120" cy="132" rx="24" ry="20" />
            <path d="M84 118 Q88 134 82 150" />
            <path d="M156 118 Q152 134 158 150" />
            <path d="M84 176 Q102 184 112 208" />
            <path d="M156 176 Q138 184 128 208" />
          </g>
        )}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 240 288"
      className="w-full h-full select-none pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="nordBodyBackGlow" cx="50%" cy="38%" r="55%">
          <stop offset="0%" stopColor="#3B4252" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#2E3440" stopOpacity="0.92" />
        </radialGradient>
      </defs>

      {/* Cabeça (costas) */}
      <path
        d="M120 14 C108 14, 102 23, 103 34 C104 43, 111 49, 120 49 C129 49, 136 43, 137 34 C138 23, 132 14, 120 14 Z"
        fill="url(#nordBodyBackGlow)"
        stroke="#B48EAD"
        strokeWidth="1.5"
      />
      {/* Silhueta corporal anatômica posterior */}
      <path
        d="M111 48 C111 54, 107 58, 96 61 C82 64, 72 69, 68 82 C62 102, 56 124, 53 144 C52 150, 58 153, 62 147 C68 130, 74 106, 80 86 C83 96, 85 112, 83 128 C80 142, 74 156, 76 174 C78 194, 83 228, 86 266 C87 271, 98 271, 100 266 C104 232, 109 198, 115 174 C117 169, 123 169, 125 174 C131 198, 136 232, 140 266 C142 271, 153 271, 154 266 C157 228, 162 194, 164 174 C166 156, 160 142, 157 128 C155 112, 157 96, 160 86 C166 106, 172 130, 178 147 C182 153, 188 150, 187 144 C184 124, 178 102, 172 82 C168 69, 158 64, 144 61 C133 58, 129 54, 129 48"
        fill="url(#nordBodyBackGlow)"
        stroke="#B48EAD"
        strokeWidth="1.55"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {/* Escápulas e contorno glúteo */}
      <path
        d="M92 78 Q103 88 108 102 M148 78 Q137 88 132 102"
        fill="none"
        stroke="#81A1C1"
        strokeWidth="0.95"
        strokeOpacity="0.5"
        strokeLinecap="round"
      />
      <path
        d="M82 158 Q101 174 120 158 Q139 174 158 158"
        fill="none"
        stroke="#B48EAD"
        strokeWidth="1.05"
        strokeOpacity="0.6"
        strokeLinecap="round"
      />
      {showGuides && (
        <g stroke="#81A1C1" strokeOpacity="0.38" strokeDasharray="3 3" strokeWidth="0.9" fill="none">
          <line x1="120" y1="50" x2="120" y2="156" />
          <ellipse cx="99" cy="154" rx="16" ry="15" />
          <ellipse cx="141" cy="154" rx="16" ry="15" />
        </g>
      )}
    </svg>
  );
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
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    moved: boolean;
  } | null>(null);

  const [vista, setVista] = useState<VistaMapaEstetico>('facial');
  const [marcadores, setMarcadores] = useState<MarcadorEstetico[]>([]);
  const [historico, setHistorico] = useState<FichaHistoricoItem[]>([]);
  const [observacoesGerais, setObservacoesGerais] = useState('');
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
  const [repositioningMarkerId, setRepositioningMarkerId] = useState<string | null>(null);
  const [showGuides, setShowGuides] = useState(true);

  // Ponto pendente de inserção ao clicar no canvas
  const [pendingPoint, setPendingPoint] = useState<{ x: number; y: number } | null>(null);
  const [regiao, setRegiao] = useState<string>('Frontal');
  const [procedimento, setProcedimento] = useState('');
  const [produtoOuDose, setProdutoOuDose] = useState('');
  const [observacao, setObservacao] = useState('');

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadFicha = useCallback(async () => {
    if (demoMode) {
      setErrorMessage(null);
      const iniciais = Array.isArray(demoInitialData?.marcadores)
        ? demoInitialData.marcadores
        : [];
      setMarcadores(iniciais);
      setHistorico(Array.isArray(demoInitialData?.historico) ? demoInitialData.historico : []);
      setObservacoesGerais(demoInitialData?.observacoesGerais || '');
      if (iniciais.length > 0) {
        setSelectedMarkerId(iniciais[0].id);
      }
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
        const lista = dadosJson.marcadores || [];
        setMarcadores(lista);
        setHistorico(Array.isArray(dadosJson.historico) ? dadosJson.historico : []);
        setObservacoesGerais(data.observacoes_gerais || '');
        setSelectedMarkerId(lista.length > 0 ? lista[0].id : null);
      } else {
        setMarcadores([]);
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

  const computePercentCoords = (clientX: number, clientY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    const x = Math.round(((clientX - rect.left) / rect.width) * 1000) / 10;
    const y = Math.round(((clientY - rect.top) / rect.height) * 1000) / 10;
    return {
      x: Math.max(2, Math.min(98, x)),
      y: Math.max(2, Math.min(98, y)),
    };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const coords = computePercentCoords(e.clientX, e.clientY);
    if (!coords) return;

    if (repositioningMarkerId) {
      const regiaoSugerida = inferirRegiaoPorCoordenada(vista, coords.x, coords.y);
      setMarcadores((prev) =>
        prev.map((m) =>
          m.id === repositioningMarkerId
            ? {
                ...m,
                x: coords.x,
                y: coords.y,
                regiao: m.regiao && m.regiao !== 'Ponto Personalizado' ? m.regiao : regiaoSugerida,
              }
            : m
        )
      );
      setSelectedMarkerId(repositioningMarkerId);
      setRepositioningMarkerId(null);
      return;
    }

    setPendingPoint(coords);
    setRegiao(inferirRegiaoPorCoordenada(vista, coords.x, coords.y));
    setSelectedMarkerId(null);
  };

  const handleMarkerPointerDown = (e: React.PointerEvent<HTMLButtonElement>, markerId: string) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      id: markerId,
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

    drag.moved = true;
    const coords = computePercentCoords(e.clientX, e.clientY);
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
      setSelectedMarkerId(markerId);
      setPendingPoint(null);
      setRepositioningMarkerId(null);
    } else {
      setSelectedMarkerId(markerId);
    }
  };

  const handleAddMarker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingPoint || !procedimento.trim()) return;

    const novoMarcador: MarcadorEstetico = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
      vista,
      x: pendingPoint.x,
      y: pendingPoint.y,
      regiao: regiao.trim() || 'Ponto Personalizado',
      procedimento: procedimento.trim(),
      produtoOuDose: produtoOuDose.trim() || undefined,
      observacao: observacao.trim() || undefined,
      dataRegistro: new Date().toLocaleDateString('pt-BR'),
    };

    setMarcadores((prev) => [...prev, novoMarcador]);
    setSelectedMarkerId(novoMarcador.id);
    setPendingPoint(null);
    setProcedimento('');
    setProdutoOuDose('');
    setObservacao('');
  };

  const handleUpdateSelectedMarker = (
    field: 'regiao' | 'procedimento' | 'produtoOuDose' | 'observacao',
    value: string
  ) => {
    if (!selectedMarkerId) return;
    setMarcadores((prev) =>
      prev.map((m) => (m.id === selectedMarkerId ? { ...m, [field]: value } : m))
    );
  };

  const handleRemoveMarker = (id: string) => {
    setMarcadores((prev) => prev.filter((m) => m.id !== id));
    if (selectedMarkerId === id) setSelectedMarkerId(null);
    if (repositioningMarkerId === id) setRepositioningMarkerId(null);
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
      setSuccessMessage('Mapa estético salvo com sucesso!');
      setTimeout(() => setSuccessMessage(null), 3500);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Falha ao salvar mapa estético.');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const marcadoresDaVista = marcadores.filter((m) => m.vista === vista);
  const selectedIndex = marcadoresDaVista.findIndex((m) => m.id === selectedMarkerId);
  const selectedMarker = selectedIndex >= 0 ? marcadoresDaVista[selectedIndex] : null;
  const regioesDisponiveis =
    vista === 'facial'
      ? REGIOES_FACIAIS
      : vista === 'sobrancelhas'
        ? REGIOES_SOBRANCELHAS
        : REGIOES_CORPORAIS;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-5xl rounded-2xl border border-[#4C566A] bg-[#2E3440] text-[#ECEFF4] shadow-2xl overflow-hidden my-auto">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#4C566A]/80 bg-[#3B4252]">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#B48EAD]/20 border border-[#B48EAD]/40 flex items-center justify-center text-[#B48EAD]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-[#ECEFF4]">
                  Mapa Estético — {clienteNome}
                </h2>
                {demoMode && (
                  <span className="rounded-md border border-[#A3BE8C]/40 bg-[#A3BE8C]/15 px-2 py-0.5 text-[10px] font-semibold text-[#A3BE8C]">
                    Modo Demo Isolado
                  </span>
                )}
              </div>
              <p className="text-xs text-[#D8DEE9]/75">
                Clique em qualquer região do desenho para marcar novos pontos ou selecione um marcador para editar e reposicionar.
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

        <div className="p-5 sm:p-6 space-y-5 max-h-[84vh] overflow-y-auto">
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

          {/* Barra de Vistas + Toggle de Guias */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {VISTAS.map((v) => {
                const isActive = vista === v.id;
                const count = marcadores.filter((m) => m.vista === v.id).length;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setVista(v.id);
                      setPendingPoint(null);
                      setRepositioningMarkerId(null);
                      setSelectedMarkerId(null);
                    }}
                    className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition ${
                      isActive
                        ? 'border-[#88C0D0] bg-[#88C0D0] text-[#2E3440]'
                        : 'border-[#4C566A] bg-[#3B4252] text-[#ECEFF4] hover:bg-[#434C5E]'
                    }`}
                  >
                    <span>{v.label}</span>
                    {count > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-mono tabular-nums ${
                          isActive ? 'bg-[#2E3440] text-[#88C0D0]' : 'bg-[#2E3440] text-[#B48EAD]'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowGuides((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#4C566A] bg-[#3B4252] hover:bg-[#434C5E] px-3 py-2 text-[11px] font-semibold text-[#D8DEE9] transition"
            >
              {showGuides ? <Eye className="w-3.5 h-3.5 text-[#88C0D0]" /> : <EyeOff className="w-3.5 h-3.5 text-[#D8DEE9]/60" />}
              <span>{showGuides ? 'Guias anatômicas visíveis' : 'Guias anatômicas ocultas'}</span>
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-xs text-[#88C0D0]">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Carregando mapa estético...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Coluna Esquerda: Canvas Anatômico Interativo */}
              <div className="lg:col-span-6 rounded-2xl border border-[#4C566A] bg-[#242933] p-4 flex flex-col items-center justify-center">
                <div
                  ref={canvasRef}
                  onClick={handleCanvasClick}
                  className={`relative w-full max-w-[330px] aspect-[5/6] rounded-xl border bg-[#2E3440] flex items-center justify-center overflow-hidden touch-none ${
                    repositioningMarkerId
                      ? 'cursor-move border-[#EBCB8B]'
                      : 'cursor-crosshair border-[#4C566A]'
                  }`}
                  title="Clique para adicionar um marcador neste ponto"
                >
                  <AestheticSvgSilhouette vista={vista} showGuides={showGuides} />

                  {/* Marcadores existentes da vista */}
                  {marcadoresDaVista.map((m, idx) => {
                    const isSel = selectedMarkerId === m.id;
                    const isRepositioning = repositioningMarkerId === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onPointerDown={(ev) => handleMarkerPointerDown(ev, m.id)}
                        onPointerMove={(ev) => handleMarkerPointerMove(ev, m.id)}
                        onPointerUp={(ev) => handleMarkerPointerUp(ev, m.id)}
                        onClick={(ev) => ev.stopPropagation()}
                        style={{ left: `${m.x}%`, top: `${m.y}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 h-6 w-6 rounded-full text-[11px] font-black tabular-nums flex items-center justify-center shadow-lg transition-transform select-none ${
                          isRepositioning
                            ? 'bg-[#EBCB8B] border-2 border-[#ECEFF4] text-[#242933] scale-125 animate-pulse z-30'
                            : isSel
                              ? 'bg-[#88C0D0] border-2 border-[#ECEFF4] text-[#242933] scale-125 ring-4 ring-[#88C0D0]/25 z-20'
                              : 'bg-[#B48EAD] border border-[#2E3440] text-[#ECEFF4] ring-4 ring-[#B48EAD]/20 hover:scale-110 z-10'
                        }`}
                        title={`#${idx + 1} ${m.regiao ? `(${m.regiao}) — ` : ''}${m.procedimento}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}

                  {/* Ponto pendente */}
                  {pendingPoint && (
                    <span
                      style={{ left: `${pendingPoint.x}%`, top: `${pendingPoint.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-[#EBCB8B] border-2 border-[#ECEFF4] text-[#242933] text-[10px] font-black flex items-center justify-center animate-pulse z-30 pointer-events-none"
                    >
                      +
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-[#D8DEE9]/80 mt-3 text-center">
                  {repositioningMarkerId
                    ? `Clique na nova posição do desenho para mover o ponto #${
                        marcadoresDaVista.findIndex((m) => m.id === repositioningMarkerId) + 1
                      }.`
                    : 'Clique em qualquer região do desenho para posicionar um novo ponto.'}
                </p>
              </div>

              {/* Coluna Direita: Novo Ponto / Inspeção & Edição / Lista */}
              <div className="lg:col-span-6 space-y-4">
                {pendingPoint && (
                  <form
                    onSubmit={handleAddMarker}
                    className="rounded-2xl border border-[#EBCB8B]/60 bg-[#3B4252] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#EBCB8B] flex items-center gap-1.5 tabular-nums">
                        <MapPin className="w-4 h-4" />
                        Novo Ponto ({pendingPoint.x}%, {pendingPoint.y}%)
                      </span>
                      <button
                        type="button"
                        onClick={() => setPendingPoint(null)}
                        className="text-xs text-[#D8DEE9]/70 hover:text-[#ECEFF4]"
                      >
                        Cancelar
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                          Região / Zona
                        </label>
                        <select
                          value={regiao}
                          onChange={(e) => setRegiao(e.target.value)}
                          className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-2 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                        >
                          {regioesDisponiveis.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                          Procedimento *
                        </label>
                        <input
                          type="text"
                          required
                          value={procedimento}
                          onChange={(e) => setProcedimento(e.target.value)}
                          placeholder="Ex: Toxina Botulínica, Preenchimento"
                          className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-2 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                          Ativo / Produto ou Dose
                        </label>
                        <input
                          type="text"
                          value={produtoOuDose}
                          onChange={(e) => setProdutoOuDose(e.target.value)}
                          placeholder="Ex: Toxina 16U, Ác. Hialurônico 1ml"
                          className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-2 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                          Observação da Sessão
                        </label>
                        <input
                          type="text"
                          value={observacao}
                          onChange={(e) => setObservacao(e.target.value)}
                          placeholder="Plano muscular, profundidade, retoque..."
                          className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-2 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#A3BE8C] hover:bg-[#A3BE8C]/90 px-4 py-2 text-xs font-bold text-[#242933] transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Adicionar Ponto</span>
                    </button>
                  </form>
                )}

                {/* Painel de Inspeção / Edição do Ponto Selecionado */}
                {!pendingPoint && selectedMarker && (
                  <div className="rounded-2xl border border-[#88C0D0]/60 bg-[#3B4252] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="h-6 w-6 rounded-full bg-[#88C0D0] text-[#242933] text-xs font-black tabular-nums flex items-center justify-center">
                          {selectedIndex + 1}
                        </span>
                        <div>
                          <span className="text-xs font-bold text-[#ECEFF4] flex items-center gap-1.5">
                            <SlidersHorizontal className="w-3.5 h-3.5 text-[#88C0D0]" />
                            Inspeção e Edição do Ponto
                          </span>
                          <span className="text-[10px] text-[#88C0D0] font-mono tabular-nums">
                            Posição ({selectedMarker.x}%, {selectedMarker.y}%) • {selectedMarker.dataRegistro}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setRepositioningMarkerId((prev) =>
                              prev === selectedMarker.id ? null : selectedMarker.id
                            )
                          }
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                            repositioningMarkerId === selectedMarker.id
                              ? 'border-[#EBCB8B] bg-[#EBCB8B]/20 text-[#EBCB8B]'
                              : 'border-[#4C566A] bg-[#2E3440] text-[#ECEFF4] hover:bg-[#434C5E]'
                          }`}
                        >
                          <Move className="w-3 h-3" />
                          <span>
                            {repositioningMarkerId === selectedMarker.id
                              ? 'Clique no desenho...'
                              : 'Reposicionar'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveMarker(selectedMarker.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#BF616A]/50 bg-[#BF616A]/15 px-2.5 py-1 text-[11px] font-semibold text-[#BF616A] hover:bg-[#BF616A]/25 transition"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Remover</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                          Região / Zona Facial
                        </label>
                        <select
                          value={
                            selectedMarker.regiao &&
                            regioesDisponiveis.includes(selectedMarker.regiao as never)
                              ? selectedMarker.regiao
                              : 'Ponto Personalizado'
                          }
                          onChange={(e) => handleUpdateSelectedMarker('regiao', e.target.value)}
                          className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-1.5 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                        >
                          {regioesDisponiveis.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                          Procedimento
                        </label>
                        <input
                          type="text"
                          value={selectedMarker.procedimento}
                          onChange={(e) =>
                            handleUpdateSelectedMarker('procedimento', e.target.value)
                          }
                          className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-1.5 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                          Ativo / Produto ou Dose
                        </label>
                        <input
                          type="text"
                          value={selectedMarker.produtoOuDose || ''}
                          onChange={(e) =>
                            handleUpdateSelectedMarker('produtoOuDose', e.target.value)
                          }
                          placeholder="Ex: 15U, 1,0 ml..."
                          className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-1.5 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-semibold text-[#D8DEE9] block mb-1">
                          Observação da Sessão
                        </label>
                        <input
                          type="text"
                          value={selectedMarker.observacao || ''}
                          onChange={(e) =>
                            handleUpdateSelectedMarker('observacao', e.target.value)
                          }
                          placeholder="Plano de aplicação, retorno..."
                          className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] px-3 py-1.5 text-xs text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Lista de Marcadores da Vista */}
                <div className="rounded-2xl border border-[#4C566A] bg-[#3B4252] p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#88C0D0]">
                      Pontos Registrados — {VISTAS.find((v) => v.id === vista)?.label} ({marcadoresDaVista.length})
                    </h3>
                    <span className="text-[10px] text-[#D8DEE9]/65">
                      Arraste no desenho ou clique para editar
                    </span>
                  </div>

                  {marcadoresDaVista.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#4C566A] bg-[#2E3440]/60 p-5 text-center text-xs text-[#D8DEE9]/65">
                      Nenhum ponto marcado nesta vista ainda. Clique no desenho ao lado para iniciar.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                      {marcadoresDaVista.map((m, idx) => {
                        const isSel = selectedMarkerId === m.id;
                        return (
                          <div
                            key={m.id}
                            onClick={() => {
                              setSelectedMarkerId(m.id);
                              setPendingPoint(null);
                              setRepositioningMarkerId(null);
                            }}
                            className={`rounded-xl border p-3 cursor-pointer transition flex items-start justify-between gap-2 ${
                              isSel
                                ? 'border-[#88C0D0] bg-[#434C5E]'
                                : 'border-[#4C566A]/70 bg-[#2E3440] hover:bg-[#434C5E]/60'
                            }`}
                          >
                            <div className="space-y-1 text-xs min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span
                                  className={`h-5 w-5 rounded-full text-[10px] font-black tabular-nums flex items-center justify-center shrink-0 ${
                                    isSel
                                      ? 'bg-[#88C0D0] text-[#242933]'
                                      : 'bg-[#B48EAD] text-[#ECEFF4]'
                                  }`}
                                >
                                  {idx + 1}
                                </span>
                                {m.regiao && (
                                  <span className="rounded bg-[#3B4252] border border-[#4C566A] px-1.5 py-0.5 text-[10px] font-semibold text-[#D8DEE9]">
                                    {m.regiao}
                                  </span>
                                )}
                                <strong className="text-[#ECEFF4] truncate">{m.procedimento}</strong>
                                {m.produtoOuDose && (
                                  <span className="rounded bg-[#3B4252] px-1.5 py-0.5 text-[10px] font-mono text-[#88C0D0]">
                                    {m.produtoOuDose}
                                  </span>
                                )}
                              </div>
                              {m.observacao && (
                                <p className="text-[11px] text-[#D8DEE9]/80 pl-7">{m.observacao}</p>
                              )}
                              <span className="text-[10px] text-[#81A1C1] pl-7 block tabular-nums">
                                Registrado em {m.dataRegistro} • ({m.x}%, {m.y}%)
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={(ev) => {
                                ev.stopPropagation();
                                handleRemoveMarker(m.id);
                              }}
                              className="rounded-lg p-1.5 text-[#BF616A] hover:bg-[#BF616A]/20 transition shrink-0"
                              title="Remover marcador"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Observações Gerais */}
                <div className="rounded-2xl border border-[#4C566A] bg-[#3B4252] p-4 space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#ECEFF4] block">
                    Observações Gerais da Ficha
                  </label>
                  <textarea
                    rows={2}
                    value={observacoesGerais}
                    onChange={(e) => setObservacoesGerais(e.target.value)}
                    placeholder="Anamnese estética, sensibilidades, metas do protocolo..."
                    className="w-full rounded-xl border border-[#4C566A] bg-[#2E3440] p-3 text-xs text-[#ECEFF4] placeholder-[#D8DEE9]/40 focus:border-[#88C0D0] focus:outline-none"
                  />
                </div>

                {historico.length > 0 && (
                  <div className="rounded-2xl border border-[#4C566A] bg-[#3B4252]/70 p-4 space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#B48EAD] flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5" />
                      <span>Histórico de Evolução ({historico.length})</span>
                    </span>
                    <div className="space-y-1.5 max-h-24 overflow-y-auto pr-1">
                      {historico.map((h) => (
                        <div
                          key={h.id}
                          className="flex items-center justify-between gap-2 text-[11px] rounded-lg bg-[#2E3440] px-3 py-1.5 text-[#D8DEE9]"
                        >
                          <span>{h.resumo}</span>
                          <span className="font-mono text-[10px] text-[#81A1C1] shrink-0 tabular-nums">
                            {h.data}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Rodapé */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#4C566A]/60">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#4C566A] bg-[#3B4252] hover:bg-[#434C5E] px-4 py-2.5 text-xs font-semibold text-[#ECEFF4] transition"
            >
              Fechar
            </button>
            <button
              type="button"
              disabled={saving || loading}
              onClick={handleSave}
              className="inline-flex items-center gap-2 rounded-xl bg-[#A3BE8C] hover:bg-[#A3BE8C]/90 px-5 py-2.5 text-xs font-bold text-[#242933] transition disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Salvando...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Salvar Mapa Estético</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
