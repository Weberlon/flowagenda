'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  FileText,
  Briefcase,
  MessageSquare,
  Copy,
  Check,
  ArrowLeft,
  Sparkles,
  Printer,
  BookOpen,
  PartyPopper,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

type DocumentoAtivo =
  | 'contrato'
  | 'plano_negocios'
  | 'abordagem'
  | 'guia_cliente'
  | 'boas_vindas';

const NICHOS = [
  { id: 'odontologia', label: 'Odontologia', clausulaExtra: 'Inclui Odontograma Digital e histórico clínico de apoio (não substitui prontuário ICP-Brasil / CFO).' },
  { id: 'estetica', label: 'Clínica de Estética', clausulaExtra: 'Inclui Mapa Estético com rastreabilidade de lote/validade e orientações pós-sessão.' },
  { id: 'barbearia', label: 'Barbearia', clausulaExtra: 'Inclui Ficha Técnica de corte/barba, recorrência e gestão de cadeiras.' },
  { id: 'petshop', label: 'Pet Shop', clausulaExtra: 'Inclui Ficha de Manejo Pet, alertas de alergia/temperamento e ciclo de banho/tosa.' },
  { id: 'psicologia', label: 'Psicologia', clausulaExtra: 'Inclui Prontuário Sigiloso restrito ao profissional (CFP/LGPD) e lembretes administrativos neutros.' },
  { id: 'podologia', label: 'Podologia', clausulaExtra: 'Inclui Mapa Podal, alertas clínicos (ex.: pé diabético) e orientações domiciliares.' },
  { id: 'tatuagem', label: 'Estúdio de Tatuagem', clausulaExtra: 'Inclui registro de sessões, referências de arte e orientações de cicatrização.' },
] as const;

const PLANOS = [
  { id: 'tier_1', label: 'Essencial (1 profissional)', vagas: 1, valorMensal: 'R$ 59,90' },
  { id: 'tier_2', label: 'Profissional (até 3 profissionais)', vagas: 3, valorMensal: 'R$ 99,90' },
  { id: 'tier_3', label: 'Autoridade (até 7 profissionais)', vagas: 7, valorMensal: 'R$ 189,90' },
] as const;

export default function GeradorDocumentosPage() {
  const [docAtivo, setDocAtivo] = useState<DocumentoAtivo>('contrato');
  const [nichoId, setNichoId] = useState<string>('odontologia');
  const [planoId, setPlanoId] = useState<string>('tier_2');
  const [ciclo, setCiclo] = useState<'Mensal' | 'Semestral' | 'Anual'>('Mensal');
  const [membroFundador, setMembroFundador] = useState(false);
  const [contratanteNome, setContratanteNome] = useState('');
  const [contratanteDoc, setContratanteDoc] = useState('');
  const [copiado, setCopiado] = useState(false);

  const nicho = NICHOS.find((n) => n.id === nichoId) ?? NICHOS[0];
  const plano = PLANOS.find((p) => p.id === planoId) ?? PLANOS[1];

  const textoGerado = useMemo(() => {
    if (docAtivo === 'contrato') {
      const nome = contratanteNome.trim() || '[NOME / RAZÃO SOCIAL DO CONTRATANTE]';
      const doc = contratanteDoc.trim() || '[CPF / CNPJ DO CONTRATANTE]';
      const regraFundador = membroFundador
        ? `\n2.4. CONDIÇÃO DE MEMBRO FUNDADOR: Aplicável isenção de taxa de implantação/setup e mensalidade promocional vitalícia, sujeita à permanência mínima de 90 (noventa) dias (ou 180 dias quando incluir otimização Google Meu Negócio). Em caso de saída antecipada, é devida exclusivamente a taxa de setup integral vigente à época da adesão (sem cumulação com multa de 20%).`
        : '';

      return `CONTRATO DE LICENCIAMENTO DE SOFTWARE (SaaS) — FLOWAGENDA
Segmento: ${nicho.label} | Plano: ${plano.label} | Ciclo: ${ciclo}${membroFundador ? ' | MEMBRO FUNDADOR' : ''}

1. DAS PARTES E OBJETO
1.1. CONTRATADA: FlowAgenda — CNPJ nº 64.227.464/0001-18, operadora da plataforma https://www.flowagenda.online.
1.2. CONTRATANTE: ${nome} (${doc}).
1.3. OBJETO: Licenciamento SaaS do plano ${plano.label} (${plano.vagas} profissional(is) ativo(s), valor base ${plano.valorMensal}/mês, vaga extra + R$ 20,00/mês), com vitrine pública, agendamento com PIN e CRM Kanban.
1.4. MÓDULO DO NICHO (${nicho.label.toUpperCase()}): ${nicho.clausulaExtra}

2. VIGÊNCIA, CICLO E RESCISÃO
2.1. Ciclo contratado: ${ciclo}.
2.2. Ciclo Mensal: cancelamento a qualquer momento sem multa após o primeiro período faturado.
2.3. Ciclos Semestral/Anual: encerramento antecipado antes do término do ciclo aplica multa compensatória de 20% sobre o saldo remanescente não usufruído (com devolução de 80% do proporcional restante quando pago à vista).${regraFundador}

3. LGPD E FORO
3.1. O CONTRATANTE atua como Controlador dos dados de seus clientes/pacientes e a CONTRATADA como Operadora (Lei nº 13.709/2018).
3.2. Fica eleito o Foro da Comarca de Contagem/MG.`;
    }

    if (docAtivo === 'plano_negocios') {
      return `PLANO DE NEGÓCIOS & OFERTA — FLOWAGENDA (${nicho.label.toUpperCase()})

• Público-alvo: ${nicho.label} com necessidade de reduzir faltas e organizar retornos.
• Plano recomendado: ${plano.label} (${plano.valorMensal}/mês)${membroFundador ? ' — Condição Membro Fundador (setup isento)' : ''}.
• Diferenciais do nicho: ${nicho.clausulaExtra}
• Expansão de receita: + R$ 20,00/mês por profissional extra além do teto do plano (${plano.vagas} vagas base).
• Infraestrutura: Multi-tenant isolado, confirmação por PIN, lembretes automáticos e cobrança recorrente Asaas.`;
    }

    if (docAtivo === 'guia_cliente') {
      return `GUIA COMPLETO DO CLIENTE — FLOWAGENDA (${nicho.label.toUpperCase()})
Plano Contratado: ${plano.label} | CNPJ FlowAgenda: 64.227.464/0001-18

1. VISÃO GERAL
O FlowAgenda transforma seu WhatsApp e sua vitrine online em uma recepção digital 24h:
• Vitrine Pública Exclusiva ([seuslug].flowagenda.online)
• Confirmação por PIN Anti-Furo e Lembretes Automáticos no WhatsApp
• Painel de Gestão (Agenda de Hoje + CRM Kanban)
• Módulo Especializado (${nicho.label}): ${nicho.clausulaExtra}

2. PASSO A PASSO NO PAINEL
• Passo 1: Acesse https://www.flowagenda.online/login e cadastre seus Serviços (15, 30, 45 ou 60 min).
• Passo 2: Cadastre sua Equipe (até ${plano.vagas} profissional(is) no plano base).
• Passo 3: Acompanhe a Agenda de Hoje, o CRM Kanban e a ficha do seu nicho.
• Passo 4: Traga sua base atual sem perder nada usando o Assistente de Migração CSV.

Suporte Oficial WhatsApp: (31) 98413-9736`;
    }

    if (docAtivo === 'boas_vindas') {
      const nome = contratanteNome.trim() || '[Nome do Cliente]';
      return `ASSUNTO: Bem-vindo(a) ao FlowAgenda! Sua agenda inteligente está pronta 🎉

Olá, ${nome}!

Parabéns pela aquisição do FlowAgenda (${plano.label} — ${nicho.label})!
A partir de agora, o seu estabelecimento conta com uma recepção digital 24h para reduzir faltas, organizar sua equipe e fidelizar clientes.

SEUS PRÓXIMOS PASSOS:
1. Acesse seu painel: https://www.flowagenda.online/login
2. Defina ou redefina sua senha: https://www.flowagenda.online/redefinir-senha
3. Sua vitrine pública: https://[seuslug].flowagenda.online
4. Suporte de implantação via WhatsApp: (31) 98413-9736

Obrigado pela confiança!
Equipe FlowAgenda • CNPJ nº 64.227.464/0001-18`;
    }

    return `FLUXO DE ABORDAGEM (WHATSAPP) — NICHO ${nicho.label.toUpperCase()}

1. Abertura:
"Olá! Vi o trabalho de vocês em ${nicho.label} e notei uma oportunidade rápida para reduzir faltas na agenda sem depender de atendimento manual."

2. Dor & Solução:
"Hoje o FlowAgenda entrega uma vitrine própria com agendamento em 30 segundos (com confirmação por PIN) e ${nicho.clausulaExtra.toLowerCase()}"

3. Convite para Demo ao Vivo:
"Montei uma prévia pronta para ${nicho.label} onde você pode testar a vitrine e o painel em tempo real. Posso te enviar o link?"`;
  }, [docAtivo, nicho, plano, ciclo, membroFundador, contratanteNome, contratanteDoc]);

  async function handleCopiar() {
    try {
      await navigator.clipboard.writeText(textoGerado);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      // ignore
    }
  }

  return (
    <div className="min-h-screen bg-[#242933] text-[#ECEFF4] p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Topo */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/superadmin"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#88C0D0] hover:underline mb-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Voltar ao SuperAdmin
            </Link>
            <h1 className="text-2xl font-bold tracking-tight text-[#ECEFF4]">
              Central de Documentos & Comercial
            </h1>
            <p className="text-xs text-[#D8DEE9]/75">
              Gere contratos por nicho/plano/Membro Fundador, planos de negócios e scripts de abordagem.
            </p>
          </div>
        </div>

        {/* Caixas Flutuantes de Seleção */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            {
              id: 'contrato' as const,
              titulo: 'Gerador de Contrato SaaS',
              desc: 'Variações por nicho, plano, ciclo e Membro Fundador.',
              icon: FileText,
            },
            {
              id: 'plano_negocios' as const,
              titulo: 'Plano de Negócios & Oferta',
              desc: 'Precificação, teto de equipe e entrega por nicho.',
              icon: Briefcase,
            },
            {
              id: 'abordagem' as const,
              titulo: 'Fluxo de Abordagem (Vendas)',
              desc: 'Script consultivo de WhatsApp adaptado ao lead.',
              icon: MessageSquare,
            },
            {
              id: 'guia_cliente' as const,
              titulo: 'Guia de Uso do Cliente',
              desc: 'Manual passo a passo sem roteiros internos.',
              icon: BookOpen,
            },
            {
              id: 'boas_vindas' as const,
              titulo: 'E-mail de Boas-Vindas',
              desc: 'Congratulação pós-compra com links de acesso.',
              icon: PartyPopper,
            },
          ].map((card) => {
            const Icon = card.icon;
            const ativo = docAtivo === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => setDocAtivo(card.id)}
                className={`rounded-2xl border p-5 text-left shadow-lg transition cursor-pointer ${
                  ativo
                    ? 'border-[#88C0D0] bg-[#3B4252]'
                    : 'border-[#4C566A]/60 bg-[#2E3440] hover:bg-[#3B4252]/70'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`h-5 w-5 ${ativo ? 'text-[#88C0D0]' : 'text-[#D8DEE9]/70'}`} />
                  <h2 className="text-sm font-bold text-[#ECEFF4]">{card.titulo}</h2>
                </div>
                <p className="mt-1.5 text-xs text-[#D8DEE9]/75">{card.desc}</p>
              </button>
            );
          })}
        </div>

        {/* Painel Enxuto: Controles + Prévia */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#4C566A]/60 bg-[#2E3440] p-5 shadow-xl space-y-4 lg:col-span-4 h-fit">
            <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#88C0D0]">
              <Sparkles className="h-4 w-4" />
              Parâmetros
            </h3>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#D8DEE9]">Nicho</label>
              <select
                value={nichoId}
                onChange={(e) => setNichoId(e.target.value)}
                className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs text-[#ECEFF4]"
              >
                {NICHOS.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#D8DEE9]">Plano</label>
              <select
                value={planoId}
                onChange={(e) => setPlanoId(e.target.value)}
                className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs text-[#ECEFF4]"
              >
                {PLANOS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            {docAtivo === 'contrato' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D8DEE9]">Ciclo</label>
                  <select
                    value={ciclo}
                    onChange={(e) => setCiclo(e.target.value as typeof ciclo)}
                    className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs text-[#ECEFF4]"
                  >
                    <option value="Mensal">Mensal</option>
                    <option value="Semestral">Semestral</option>
                    <option value="Anual">Anual</option>
                  </select>
                </div>

                <label className="flex items-center gap-2 text-xs text-[#ECEFF4] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={membroFundador}
                    onChange={(e) => setMembroFundador(e.target.checked)}
                    className="rounded border-[#4C566A]"
                  />
                  <span>Incluir cláusula Membro Fundador</span>
                </label>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D8DEE9]">
                    Contratante (opcional)
                  </label>
                  <input
                    type="text"
                    value={contratanteNome}
                    onChange={(e) => setContratanteNome(e.target.value)}
                    placeholder="Nome ou Razão Social"
                    className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs text-[#ECEFF4]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D8DEE9]">
                    CPF/CNPJ do Contratante (opcional)
                  </label>
                  <input
                    type="text"
                    value={contratanteDoc}
                    onChange={(e) => setContratanteDoc(e.target.value)}
                    placeholder="00.000.000/0001-00"
                    className="w-full rounded-xl border border-[#4C566A] bg-[#242933] px-3 py-2 text-xs font-mono text-[#ECEFF4]"
                  />
                </div>
              </>
            )}
          </div>

          {/* Área do Documento Gerado */}
          <div className="rounded-2xl border border-[#4C566A]/60 bg-[#2E3440] p-5 shadow-xl space-y-3 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <BrandLogo variant="sm" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#ECEFF4]">
                  Documento Gerado
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopiar}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#88C0D0] px-3.5 py-2 text-xs font-bold text-[#242933] hover:bg-[#9fd0de] cursor-pointer"
                >
                  {copiado ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiado ? 'Copiado!' : 'Copiar Texto'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#4C566A] bg-[#242933] px-3.5 py-2 text-xs font-semibold text-[#ECEFF4] hover:bg-[#3B4252] cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Imprimir / PDF</span>
                </button>
              </div>
            </div>

            <textarea
              rows={18}
              readOnly
              value={textoGerado}
              className="w-full rounded-xl border border-[#4C566A] bg-[#242933] p-4 font-mono text-xs leading-relaxed text-[#ECEFF4] focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
