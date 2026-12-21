import Link from 'next/link';
import { ArrowLeft, FileText } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

export default function TermosPage() {
  return (
    <main className="min-h-screen bg-[#242933] text-[#ECEFF4] px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-[#3B4252] bg-[#2E3440] p-6 sm:p-10 shadow-xl">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#88C0D0] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar para o início
          </Link>
          <BrandLogo variant="sm" />
        </div>

        <div className="flex items-center gap-2.5">
          <FileText className="h-6 w-6 text-[#88C0D0]" />
          <h1 className="text-2xl font-bold">Termos de Uso</h1>
        </div>

        <p className="text-xs text-[#D8DEE9]/80">
          FlowAgenda • CNPJ nº 64.227.464/0001-18 • Última atualização: Dezembro/2026
        </p>

        <section className="space-y-3 text-sm leading-relaxed text-[#D8DEE9]">
          <h2 className="text-base font-bold text-[#ECEFF4]">1. Objeto</h2>
          <p>
            O FlowAgenda é uma plataforma SaaS de agendamento online, gestão de equipe, CRM e automação de lembretes, licenciada em caráter não exclusivo e por prazo determinado conforme o plano contratado.
          </p>

          <h2 className="text-base font-bold text-[#ECEFF4] pt-2">2. Responsabilidade sobre Conteúdo e Escopo</h2>
          <p>
            O Lojista é responsável pela veracidade das informações, preços, imagens e autorizações de uso inseridas em sua vitrine. As fichas de apoio operacional no painel não substituem prontuário médico/odontológico certificado no padrão ICP-Brasil.
          </p>

          <h2 className="text-base font-bold text-[#ECEFF4] pt-2">3. Ciclos, Cancelamento e Foro</h2>
          <p>
            Planos mensais podem ser cancelados a qualquer momento para o ciclo seguinte. Planos semestrais, anuais e condições de Membro Fundador seguem as regras de permanência descritas no contrato de licenciamento. Fica eleito o Foro da Comarca de Contagem/MG.
          </p>
        </section>
      </div>
    </main>
  );
}
