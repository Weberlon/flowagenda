'use client';

import React, { useEffect, useState } from 'react';
import { Paperclip, Upload, ExternalLink, Loader2, Trash2 } from 'lucide-react';

interface AttachmentItem {
  id: string;
  categoria: string;
  nome_arquivo: string;
  tamanho_bytes: number;
  observacao: string | null;
  signed_url: string | null;
  criado_em: string;
}

interface PatientAttachmentsSectionProps {
  clienteId: string;
  demoMode?: boolean;
}

export function PatientAttachmentsSection({
  clienteId,
  demoMode = false,
}: PatientAttachmentsSectionProps) {
  const [items, setItems] = useState<AttachmentItem[]>([]);
  const [categoria, setCategoria] = useState('exame');
  const [observacao, setObservacao] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (demoMode || !clienteId) return;
    fetch(`/api/attachments?clienteId=${encodeURIComponent(clienteId)}`)
      .then((r) => r.json())
      .then((d) => setItems(d.attachments || []))
      .catch(() => {});
  }, [clienteId, demoMode]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (demoMode) {
      setItems((prev) => [
        {
          id: `demo-att-${Date.now()}`,
          categoria,
          nome_arquivo: file.name,
          tamanho_bytes: file.size,
          observacao: observacao.trim() || null,
          signed_url: null,
          criado_em: new Date().toISOString(),
        },
        ...prev,
      ]);
      setObservacao('');
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('clienteId', clienteId);
      fd.append('categoria', categoria);
      if (observacao.trim()) fd.append('observacao', observacao.trim());

      const res = await fetch('/api/attachments', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok && data.attachment) {
        setItems((prev) => [data.attachment, ...prev]);
        setObservacao('');
      }
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#4C566A]/60 bg-[#2E3440] p-4 space-y-3 text-[#ECEFF4]">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold">
          <Paperclip className="h-4 w-4 text-[#88C0D0]" />
          Anexos & Histórico Legado
        </span>
        <span className="text-[11px] text-[#D8DEE9]/70 tabular-nums">{items.length} arquivo(s)</span>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          className="rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs"
        >
          <option value="exame">Raio-X / Exame</option>
          <option value="odontograma_legado">Odontograma Antigo</option>
          <option value="documento">PDF / Documento</option>
        </select>
        <input
          type="text"
          value={observacao}
          onChange={(e) => setObservacao(e.target.value)}
          placeholder="Observação opcional"
          className="rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs"
        />
        <label className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#88C0D0] px-3 py-2 text-xs font-bold text-[#242933] cursor-pointer whitespace-nowrap">
          {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          <span>{uploading ? 'Enviando...' : 'Anexar Arquivo'}</span>
          <input type="file" onChange={handleUpload} className="hidden" />
        </label>
      </div>

      {items.length > 0 && (
        <div className="space-y-1.5 max-h-40 overflow-y-auto">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-[#4C566A]/50 bg-[#242933] px-3 py-2 text-xs"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold">{item.nome_arquivo}</p>
                <p className="text-[10px] text-[#D8DEE9]/65">
                  {item.categoria} {item.observacao ? `• ${item.observacao}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {item.signed_url && (
                  <a
                    href={item.signed_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#88C0D0] hover:underline"
                  >
                    <span>Abrir</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    if (demoMode) {
                      setItems((prev) => prev.filter((x) => x.id !== item.id));
                      return;
                    }
                    const res = await fetch(`/api/attachments?id=${encodeURIComponent(item.id)}`, {
                      method: 'DELETE',
                    });
                    if (res.ok) {
                      setItems((prev) => prev.filter((x) => x.id !== item.id));
                    }
                  }}
                  aria-label={`Excluir ${item.nome_arquivo}`}
                  className="rounded p-1 text-[#BF616A] hover:bg-[#BF616A]/15 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
