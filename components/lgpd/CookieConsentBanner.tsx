'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, X } from 'lucide-react';

const STORAGE_KEY = 'flowagenda_cookie_consent_v1';

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) setVisible(true);
    } catch {
      // ignore
    }
  }, []);

  function saveConsent(analytics: boolean) {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          essential: true,
          analytics,
          acceptedAt: new Date().toISOString(),
        })
      );
    } catch {
      // ignore
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Aviso de Cookies e Privacidade"
      className="fixed bottom-4 inset-x-4 z-50 mx-auto max-w-4xl rounded-2xl border border-[#4C566A] bg-[#242933]/95 p-4 sm:p-5 text-[#ECEFF4] shadow-2xl backdrop-blur-md"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#A3BE8C]" />
          <div className="text-xs leading-relaxed text-[#D8DEE9]">
            <p className="font-bold text-[#ECEFF4]">
              Privacidade & Cookies (LGPD) — FlowAgenda
            </p>
            <p className="mt-0.5">
              Utilizamos cookies essenciais para autenticação, segurança de sessão e confirmação de agendamentos por PIN. Consulte nossa{' '}
              <Link href="/privacidade" className="text-[#88C0D0] underline hover:text-[#9fd0de]">
                Política de Privacidade
              </Link>{' '}
              e os{' '}
              <Link href="/termos" className="text-[#88C0D0] underline hover:text-[#9fd0de]">
                Termos de Uso
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => saveConsent(false)}
            className="rounded-xl border border-[#4C566A] bg-[#2E3440] px-3.5 py-2 text-xs font-semibold text-[#ECEFF4] hover:bg-[#3B4252] whitespace-nowrap cursor-pointer"
          >
            Apenas Essenciais
          </button>
          <button
            type="button"
            onClick={() => saveConsent(true)}
            className="rounded-xl bg-[#88C0D0] px-4 py-2 text-xs font-bold text-[#242933] hover:bg-[#9fd0de] whitespace-nowrap cursor-pointer"
          >
            Aceitar Todos
          </button>
          <button
            type="button"
            onClick={() => saveConsent(false)}
            aria-label="Fechar aviso de cookies"
            className="rounded-lg p-1.5 text-[#D8DEE9]/70 hover:bg-[#3B4252] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
