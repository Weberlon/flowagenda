import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

export default function PrivacidadePage() {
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
          <ShieldCheck className="h-6 w-6 text-[#A3BE8C]" />
          <h1 className="text-2xl font-bold">Política de Privacidade (LGPD)</h1>
        </div>

        <p className="text-xs text-[#D8DEE9]/80">
          FlowAgenda • CNPJ nº 64.227.464/0001-18 • Última atualização: Dezembro/2026
        </p>

        <section className="space-y-3 text-sm leading-relaxed text-[#D8DEE9]">
          <h2 className="text-base font-bold text-[#ECEFF4]">1. Papéis na LGPD (Lei nº 13.709/2018)</h2>
          <p>
            O estabelecimento assinante (Lojista/Clínica) atua como <strong>Controlador</strong> dos dados de seus clientes e pacientes, definindo a finalidade do atendimento. A <strong>FlowAgenda</strong> atua como <strong>Operadora</strong>, processando os dados estritamente para viabilizar o agendamento, lembretes e gestão operacional.
          </p>

          <h2 className="text-base font-bold text-[#ECEFF4] pt-2">2. Dados Coletados e Finalidade</h2>
          <p>
            Coletamos apenas os dados necessários para autenticação de contas, agendamento online com validação por PIN, notificações transacionais via WhatsApp e faturamento de assinaturas. Não comercializamos dados pessoais com terceiros.
          </p>

          <h2 className="text-base font-bold text-[#ECEFF4] pt-2">3. Cookies</h2>
          <p>
            Utilizamos cookies estritamente necessários para manter sua sessão autenticada e preferências de navegação. Você pode optar por aceitar apenas cookies essenciais no banner exibido no rodapé.
          </p>

          <h2 className="text-base font-bold text-[#ECEFF4] pt-2">4. Retenção, Exclusão e Direitos do Titular</h2>
          <p>
            Após o encerramento da assinatura, os dados permanecem disponíveis por até 30 dias para exportação, sendo excluídos definitivamente em seguida, ressalvadas obrigações legais. Solicitações de acesso, correção ou exclusão podem ser feitas pelo canal oficial de suporte no WhatsApp.
          </p>
        </section>
      </div>
    </main>
  );
}
