'use client';

import React, { useMemo, useState } from 'react';
import { Upload, FileSpreadsheet, CheckCircle2, AlertTriangle, Download, Loader2, ArrowRight } from 'lucide-react';

export interface CsvTenantOption {
  id: string;
  nome: string;
}

interface CsvMigrationWizardProps {
  mode: 'superadmin' | 'lojista';
  fixedTenantId?: string;
  tenants?: CsvTenantOption[];
}

type ConflictRule = 'ignorar' | 'atualizar' | 'mesclar';

function sanitizeCsvCell(val: string): string {
  const s = String(val ?? '');
  if (/^[=+\-@]/.test(s)) return `'${s}`;
  return s;
}

function detectDelimiter(sample: string): ';' | ',' {
  const firstLine = sample.split(/\r?\n/)[0] || '';
  const semi = (firstLine.match(/;/g) || []).length;
  const comma = (firstLine.match(/,/g) || []).length;
  return semi >= comma ? ';' : ',';
}

export function CsvMigrationWizard({ mode, fixedTenantId, tenants = [] }: CsvMigrationWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [tenantId, setTenantId] = useState(fixedTenantId || tenants[0]?.id || '');
  const [encoding, setEncoding] = useState<'UTF-8' | 'ISO-8859-1'>('UTF-8');
  const [delimiter, setDelimiter] = useState<';' | ','>(';');
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);
  const [colNome, setColNome] = useState(0);
  const [colTelefone, setColTelefone] = useState(1);
  const [colEmail, setColEmail] = useState(2);
  const [conflictRule, setConflictRule] = useState<ConflictRule>('ignorar');
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{
    importados: number;
    duplicados: number;
    erros: { linha: number; motivo: string; dados: string }[];
  } | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const buffer = await file.arrayBuffer();
    const decoder = new TextDecoder(encoding);
    const text = decoder.decode(buffer);
    const detected = detectDelimiter(text);
    setDelimiter(detected);

    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) return;
    const parsed = lines.map((line) => line.split(detected).map((c) => c.trim().replace(/^"|"$/g, '')));
    setHeaders(parsed[0]);
    setRows(parsed.slice(1));
    setStep(2);
  }

  const dryRun = useMemo(() => {
    const seenPhones = new Set<string>();
    let validos = 0;
    let duplicados = 0;
    let erros = 0;

    rows.forEach((r) => {
      const nome = (r[colNome] || '').trim();
      const tel = (r[colTelefone] || '').replace(/\D/g, '');
      if (!nome || tel.length < 10) {
        erros++;
      } else if (seenPhones.has(tel)) {
        duplicados++;
      } else {
        seenPhones.add(tel);
        validos++;
      }
    });

    return { validos, duplicados, erros, total: rows.length };
  }, [rows, colNome, colTelefone]);

  async function handleImport() {
    if (!tenantId) return;
    setImporting(true);
    try {
      const payloadRows = rows.map((r, idx) => ({
        linha: idx + 2,
        nome: (r[colNome] || '').trim(),
        telefone: (r[colTelefone] || '').replace(/\D/g, ''),
        email: (r[colEmail] || '').trim() || null,
      }));

      const res = await fetch('/api/import/clientes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId,
          conflictRule,
          rows: payloadRows,
        }),
      });
      const data = await res.json();
      setResult(data);
      setStep(3);
    } finally {
      setImporting(false);
    }
  }

  function downloadErrorsCsv() {
    if (!result?.erros?.length) return;
    const header = 'linha;motivo;dados\n';
    const body = result.erros
      .map((err) =>
        [
          sanitizeCsvCell(String(err.linha)),
          sanitizeCsvCell(err.motivo),
          sanitizeCsvCell(err.dados),
        ].join(';')
      )
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'erros.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="rounded-2xl border border-[#4C566A]/60 bg-[#2E3440] p-6 text-[#ECEFF4] shadow-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="h-5 w-5 text-[#88C0D0]" />
          <h2 className="text-base font-bold">Assistente de Migração CSV</h2>
        </div>
        <span className="rounded-full bg-[#242933] px-3 py-1 text-xs font-mono text-[#88C0D0] tabular-nums">
          Passo {step} de 3
        </span>
      </div>

      {mode === 'superadmin' && (
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#D8DEE9]">Estabelecimento (Tenant)</label>
          <select
            value={tenantId}
            onChange={(e) => setTenantId(e.target.value)}
            className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs text-[#ECEFF4]"
          >
            {tenants.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nome}
              </option>
            ))}
          </select>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#D8DEE9]">Encoding</label>
              <select
                value={encoding}
                onChange={(e) => setEncoding(e.target.value as 'UTF-8' | 'ISO-8859-1')}
                className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs text-[#ECEFF4]"
              >
                <option value="UTF-8">UTF-8 (Padrão)</option>
                <option value="ISO-8859-1">Latin-1 (Excel antigo)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#D8DEE9]">Delimitador</label>
              <select
                value={delimiter}
                onChange={(e) => setDelimiter(e.target.value as ';' | ',')}
                className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs text-[#ECEFF4]"
              >
                <option value=";">Ponto e vírgula (;)</option>
                <option value=",">Vírgula (,)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'clientes', label: 'Modelo Clientes', content: 'nome;telefone;email\nMaria Silva;31999990000;maria@email.com\n' },
              { id: 'servicos', label: 'Modelo Serviços', content: 'nome;duracao_minutos;preco\nCorte Social;30;60.00\n' },
              { id: 'agendamentos', label: 'Modelo Agendamentos', content: 'cliente_nome;telefone;servico;data_hora\nMaria Silva;31999990000;Corte Social;2026-12-22 14:00\n' },
            ].map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  const blob = new Blob([tpl.content], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `modelo_${tpl.id}.csv`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#4C566A] bg-[#242933] px-2.5 py-1.5 text-[11px] font-semibold text-[#88C0D0] hover:bg-[#3B4252] cursor-pointer whitespace-nowrap"
              >
                <Download className="h-3 w-3" />
                <span>{tpl.label}</span>
              </button>
            ))}
          </div>

          <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#4C566A] bg-[#242933]/60 p-8 cursor-pointer hover:border-[#88C0D0]">
            <Upload className="h-7 w-7 text-[#88C0D0] mb-2" />
            <span className="text-xs font-semibold">Selecionar arquivo .csv</span>
            <input type="file" accept=".csv,text/csv" onChange={handleFileChange} className="hidden" />
          </label>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#D8DEE9]">Coluna Nome</label>
              <select
                value={colNome}
                onChange={(e) => setColNome(Number(e.target.value))}
                className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs text-[#ECEFF4]"
              >
                {headers.map((h, i) => (
                  <option key={i} value={i}>{h}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#D8DEE9]">Coluna WhatsApp</label>
              <select
                value={colTelefone}
                onChange={(e) => setColTelefone(Number(e.target.value))}
                className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs text-[#ECEFF4]"
              >
                {headers.map((h, i) => (
                  <option key={i} value={i}>{h}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#D8DEE9]">Coluna E-mail</label>
              <select
                value={colEmail}
                onChange={(e) => setColEmail(Number(e.target.value))}
                className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs text-[#ECEFF4]"
              >
                {headers.map((h, i) => (
                  <option key={i} value={i}>{h}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#4C566A] bg-[#242933] p-3 text-center text-xs tabular-nums">
            <div>
              <span className="block text-[#A3BE8C] font-bold text-base">{dryRun.validos}</span>
              <span className="text-[#D8DEE9]/70">Válidos</span>
            </div>
            <div>
              <span className="block text-[#EBCB8B] font-bold text-base">{dryRun.duplicados}</span>
              <span className="text-[#D8DEE9]/70">Duplicados</span>
            </div>
            <div>
              <span className="block text-[#BF616A] font-bold text-base">{dryRun.erros}</span>
              <span className="text-[#D8DEE9]/70">Erros</span>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#D8DEE9]">Regra de Conflito</label>
            <select
              value={conflictRule}
              onChange={(e) => setConflictRule(e.target.value as ConflictRule)}
              className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs text-[#ECEFF4]"
            >
              <option value="ignorar">Ignorar duplicados</option>
              <option value="atualizar">Atualizar cadastro existente</option>
              <option value="mesclar">Mesclar apenas campos vazios</option>
            </select>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-xl border border-[#4C566A] px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Voltar
            </button>
            <button
              type="button"
              disabled={importing || dryRun.validos === 0}
              onClick={handleImport}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#88C0D0] px-4 py-2 text-xs font-bold text-[#242933] disabled:opacity-50 cursor-pointer"
            >
              {importing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowRight className="h-3.5 w-3.5" />}
              <span>Importar em Lote</span>
            </button>
          </div>
        </div>
      )}

      {step === 3 && result && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 rounded-xl border border-[#A3BE8C]/40 bg-[#A3BE8C]/10 p-4 text-xs text-[#A3BE8C]">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>
              Importação concluída: <strong>{result.importados}</strong> importados,{' '}
              <strong>{result.duplicados}</strong> duplicados,{' '}
              <strong>{result.erros.length}</strong> erros.
            </span>
          </div>

          {result.erros.length > 0 && (
            <button
              type="button"
              onClick={downloadErrorsCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#EBCB8B]/50 bg-[#EBCB8B]/10 px-4 py-2 text-xs font-bold text-[#EBCB8B] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Baixar erros.csv (sanitizado)</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
