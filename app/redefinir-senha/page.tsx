'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';
import { BrandLogo } from '@/components/BrandLogo';
import { Lock, Loader2, CheckCircle2 } from 'lucide-react';

export default function RedefinirSenhaPage() {
  const router = useRouter();
  const supabase = createClient();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError('Link expirado ou sessão inválida. Solicite uma nova recuperação.');
        return;
      }
      setSuccess(true);
      setTimeout(() => router.push('/dashboard'), 1500);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#242933] text-[#ECEFF4] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#3B4252] bg-[#2E3440] p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <BrandLogo variant="md" />
          <h1 className="text-xl font-bold text-[#ECEFF4] pt-2">Redefinir Senha</h1>
          <p className="text-xs text-[#D8DEE9]/75">
            Escolha uma nova senha segura para acessar seu painel.
          </p>
        </div>

        {success ? (
          <div className="rounded-xl border border-[#A3BE8C]/40 bg-[#A3BE8C]/10 p-4 text-center space-y-2">
            <CheckCircle2 className="h-6 w-6 text-[#A3BE8C] mx-auto" />
            <p className="text-sm font-semibold text-[#A3BE8C]">
              Senha atualizada! Redirecionando para o painel...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#D8DEE9]">
                Nova senha
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3.5 py-2.5 text-sm text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#D8DEE9]">
                Confirmar nova senha
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repita a nova senha"
                className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3.5 py-2.5 text-sm text-[#ECEFF4] focus:border-[#88C0D0] focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-[#BF616A]/40 bg-[#BF616A]/10 px-3.5 py-2.5 text-xs text-[#BF616A]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#88C0D0] px-4 py-2.5 text-sm font-bold text-[#242933] hover:bg-[#9fd0de] disabled:opacity-50 cursor-pointer"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              <span>{loading ? 'Salvando...' : 'Salvar Nova Senha'}</span>
            </button>
          </form>
        )}

        <div className="text-center">
          <Link href="/login" className="text-xs text-[#88C0D0] hover:underline">
            Voltar para o login
          </Link>
        </div>
      </div>
    </div>
  );
}
