'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Copy, Check, MessageCircle, Mail, Link2 } from 'lucide-react';
import { VITRINE_THEMES, type VitrineThemeId } from '@/src/config/vitrine-themes';

const NICHOS_DEMO = [
  { id: 'odontologia', label: 'Odontologia' },
  { id: 'estetica', label: 'Clínica de Estética' },
  { id: 'barbearia', label: 'Barbearia' },
  { id: 'petshop', label: 'Pet Shop' },
  { id: 'psicologia', label: 'Psicologia' },
  { id: 'podologia', label: 'Podologia' },
  { id: 'estudio_tatuagem', label: 'Estúdio de Tatuagem' },
] as const;

export function DemoLinkGenerator() {
  const [nicho, setNicho] = useState<string>('odontologia');
  const [tema, setTema] = useState<string>('');
  const [nomeContato, setNomeContato] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [origin, setOrigin] = useState('https://www.flowagenda.online');
  const [copiadoLink, setCopiadoLink] = useState(false);
  const [copiadoMsg, setCopiadoMsg] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.origin) {
      setOrigin(window.location.origin);
    }
  }, []);

  const nichoLabel = NICHOS_DEMO.find((n) => n.id === nicho)?.label || nicho;

  const demoUrl = useMemo(() => {
    const base = `${origin}/demo?nicho=${encodeURIComponent(nicho)}`;
    return tema ? `${base}&tema=${encodeURIComponent(tema)}` : base;
  }, [origin, nicho, tema]);

  const mensagem = useMemo(() => {
    const saudacao = nomeContato.trim() ? `Olá, ${nomeContato.trim()}!` : 'Olá!';
    return `${saudacao} Preparei uma demonstração interativa do FlowAgenda para ${nichoLabel}, já com vitrine pública e painel de agenda funcionando:\n\n${demoUrl}\n\nVocê pode testar o agendamento com PIN na hora!`;
  }, [nomeContato, nichoLabel, demoUrl]);

  const whatsappUrl = useMemo(() => {
    const digits = whatsapp.replace(/\D/g, '');
    const withCountry = digits.startsWith('55') ? digits : digits ? `55${digits}` : '';
    const base = withCountry ? `https://wa.me/${withCountry}` : 'https://wa.me/';
    return `${base}?text=${encodeURIComponent(mensagem)}`;
  }, [whatsapp, mensagem]);

  const mailtoUrl = useMemo(() => {
    const subject = `Demonstração FlowAgenda — ${nichoLabel}`;
    return `mailto:${encodeURIComponent(email.trim())}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mensagem)}`;
  }, [email, nichoLabel, mensagem]);

  async function copiar(texto: string, tipo: 'link' | 'msg') {
    try {
      await navigator.clipboard.writeText(texto);
      if (tipo === 'link') {
        setCopiadoLink(true);
        setTimeout(() => setCopiadoLink(false), 2500);
      } else {
        setCopiadoMsg(true);
        setTimeout(() => setCopiadoMsg(false), 2500);
      }
    } catch {
      // ignore
    }
  }

  return (
    <div className="rounded-2xl border border-[#4C566A]/60 bg-[#2E3440] p-6 shadow-xl space-y-5">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#ECEFF4]">
          <Link2 className="h-5 w-5 text-[#88C0D0]" />
          Gerador de Links de Demo & Envio Rápido
        </h2>
        <p className="text-xs text-[#D8DEE9]/75">
          Gere links personalizados da vitrine demo por nicho e envie em 1 clique via WhatsApp ou E-mail.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#D8DEE9]">Nicho</label>
          <select
            value={nicho}
            onChange={(e) => setNicho(e.target.value)}
            className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs text-[#ECEFF4]"
          >
            {NICHOS_DEMO.map((n) => (
              <option key={n.id} value={n.id}>
                {n.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#D8DEE9]">
            Preset Visual (opcional)
          </label>
          <select
            value={tema}
            onChange={(e) => setTema(e.target.value)}
            className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs text-[#ECEFF4]"
          >
            <option value="">Padrão do nicho</option>
            {Object.values(VITRINE_THEMES).map((t) => (
              <option key={t.id} value={t.id as VitrineThemeId}>
                {t.nome}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#D8DEE9]">
            Nome do estabelecimento / contato (opcional)
          </label>
          <input
            type="text"
            value={nomeContato}
            onChange={(e) => setNomeContato(e.target.value)}
            placeholder="Ex: Dra. Camila / Clínica Lumière"
            className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs text-[#ECEFF4]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#D8DEE9]">
            WhatsApp (DDD + número)
          </label>
          <input
            type="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="(31) 99999-0000"
            className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs font-mono text-[#ECEFF4]"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-[#D8DEE9]">
            E-mail do potencial cliente (opcional)
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="contato@clinica.com.br"
            className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs text-[#ECEFF4]"
          />
        </div>
      </div>

      {/* URL Gerada */}
      <div className="rounded-xl border border-[#4C566A] bg-[#242933] px-3.5 py-2.5 text-xs font-mono text-[#88C0D0] break-all">
        {demoUrl}
      </div>

      {/* Ações em 1 Clique */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => copiar(demoUrl, 'link')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#88C0D0] px-4 py-2 text-xs font-bold text-[#242933] hover:bg-[#9fd0de] whitespace-nowrap cursor-pointer"
        >
          {copiadoLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copiadoLink ? 'Copiado!' : 'Copiar Link'}</span>
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#A3BE8C] px-4 py-2 text-xs font-bold text-[#242933] hover:bg-[#b5ce9f] whitespace-nowrap"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          <span>Enviar no WhatsApp</span>
        </a>

        <a
          href={mailtoUrl}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#4C566A] bg-[#242933] px-4 py-2 text-xs font-semibold text-[#ECEFF4] hover:bg-[#3B4252] whitespace-nowrap"
        >
          <Mail className="h-3.5 w-3.5" />
          <span>Enviar por E-mail</span>
        </a>

        <button
          type="button"
          onClick={() => copiar(mensagem, 'msg')}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#4C566A] bg-[#242933] px-4 py-2 text-xs font-semibold text-[#ECEFF4] hover:bg-[#3B4252] whitespace-nowrap cursor-pointer"
        >
          {copiadoMsg ? <Check className="h-3.5 w-3.5 text-[#A3BE8C]" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copiadoMsg ? 'Mensagem Copiada!' : 'Copiar Mensagem'}</span>
        </button>
      </div>
    </div>
  );
}
