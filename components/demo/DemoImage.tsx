'use client';

import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface DemoImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  portrait?: boolean;
}

export function DemoImage({
  src,
  alt,
  className = '',
  priority = false,
  portrait = false,
}: DemoImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#FCE9D8] to-[#F4D3B8] text-[#8F3F1A] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Sparkles className="h-6 w-6 opacity-60" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
      className={`object-cover ${portrait ? 'object-top' : 'object-center'} ${priority ? 'flow-hero-photo' : ''} ${className}`}
    />
  );
}
