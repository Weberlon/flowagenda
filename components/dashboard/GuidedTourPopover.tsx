'use client';

import React from 'react';
import { HelpCircle, X, Check } from 'lucide-react';
import { OPCAO2_CLASSES } from '@/lib/theme-opcao2';

interface GuidedTourToggleButtonProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function GuidedTourToggleButton({ isOpen, onToggle }: GuidedTourToggleButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
        isOpen
          ? 'border-[#C25E2E] bg-[#FCE9D8] text-[#8F3F1A]'
          : 'border-[#E5D4C3] bg-[#FFFDF9] text-[#5C4B3E] hover:bg-[#FAF3EC]'
      }`}
    >
      <HelpCircle className="h-3.5 w-3.5 shrink-0" />
      <span>Navegação guiada</span>
    </button>
  );
}

interface GuidedTourPopoverProps {
  isOpen: boolean;
  titulo: string;
  descricao: string;
  dontShowAgain: boolean;
  onChangeDontShowAgain: (value: boolean) => void;
  onClose: () => void;
}

export function GuidedTourPopover({
  isOpen,
  titulo,
  descricao,
  dontShowAgain,
  onChangeDontShowAgain,
  onClose,
}: GuidedTourPopoverProps) {
  if (!isOpen) return null;

  return (
    <div className="rounded-2xl border-2 border-[#C25E2E] bg-gradient-to-br from-[#FFFDF9] via-[#FAF3EC] to-[#FCE9D8] p-4 shadow-md text-[#2E241D]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-serif text-base font-bold text-[#2E241D]">{titulo}</h3>
          <p className="mt-1 text-xs leading-relaxed text-[#5C4B3E]">{descricao}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar navegação guiada"
          className="rounded-lg border border-[#E5D4C3] bg-[#FFFDF9] p-1 text-[#5C4B3E] hover:bg-[#F3E2CA] shrink-0 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-[#E5D4C3]">
        <label className="inline-flex items-center gap-2 text-[11px] font-medium text-[#5C4B3E] cursor-pointer">
          <input
            type="checkbox"
            checked={dontShowAgain}
            onChange={(e) => onChangeDontShowAgain(e.target.checked)}
            className="rounded border-[#C87D55]"
          />
          <span>Não mostrar automaticamente ao abrir esta aba</span>
        </label>

        <button
          type="button"
          onClick={onClose}
          className={`px-3.5 py-1.5 text-xs whitespace-nowrap ${OPCAO2_CLASSES.peachCta}`}
        >
          <Check className="h-3.5 w-3.5" />
          <span>Concluir</span>
        </button>
      </div>
    </div>
  );
}
