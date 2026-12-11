'use client';

import React from 'react';
import type { VistaMapaEstetico } from '@/types/niche';

interface AestheticSvgSilhouetteProps {
  vista: VistaMapaEstetico;
  showGuides: boolean;
  showGrid?: boolean;
}

const IMAGE_MAP: Record<VistaMapaEstetico, { src: string; alt: string }> = {
  facial: {
    src: '/images/mapa-estetico/facial.jpg',
    alt: 'Anatomia facial estética frontal',
  },
  perfil: {
    src: '/images/mapa-estetico/perfil.jpg',
    alt: 'Anatomia facial em perfil lateral',
  },
  sobrancelhas: {
    src: '/images/mapa-estetico/sobrancelhas.jpg',
    alt: 'Anatomia e visagismo de sobrancelhas',
  },
  unhas: {
    src: '/images/mapa-estetico/unhas.jpg',
    alt: 'Anatomia das mãos e unhas para nail design',
  },
  corporal_frente: {
    src: '/images/mapa-estetico/corporal-frente.jpg',
    alt: 'Anatomia corporal vista anterior',
  },
  corporal_costas: {
    src: '/images/mapa-estetico/corporal-costas.jpg',
    alt: 'Anatomia corporal vista posterior',
  },
};

export function AestheticSvgSilhouette({
  vista,
  showGuides,
  showGrid = false,
}: AestheticSvgSilhouetteProps) {
  const asset = IMAGE_MAP[vista];

  return (
    <div className="relative w-full h-full select-none pointer-events-none overflow-hidden rounded-xl bg-[#2E3440]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={asset.src}
        alt={asset.alt}
        draggable={false}
        className={`w-full h-full object-cover transition-opacity duration-200 mix-blend-lighten ${
          showGuides ? 'opacity-100' : 'opacity-80'
        }`}
      />

      {showGrid && (
        <svg
          viewBox="0 0 240 320"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <g stroke="#81A1C1" strokeOpacity="0.28" strokeWidth="0.6">
            {[48, 96, 120, 144, 192].map((x) => (
              <line key={`vx-${x}`} x1={x} y1={0} x2={x} y2={320} strokeDasharray="2 3" />
            ))}
            {[48, 96, 144, 160, 192, 240, 288].map((y) => (
              <line key={`hy-${y}`} x1={0} y1={y} x2={240} y2={y} strokeDasharray="2 3" />
            ))}
          </g>
        </svg>
      )}
    </div>
  );
}
