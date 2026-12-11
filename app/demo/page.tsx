import type { Metadata } from 'next';
import { Suspense } from 'react';
import { DemoAgendamentoClient } from './demo-agendamento-client';
import { resolverNichoDemo } from '@/lib/demo-painel-data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Demonstração ao Vivo | FlowAgenda',
  description:
    'Experimente na prática o fluxo de agendamento online com trava de 10 minutos e confirmação por PIN do FlowAgenda.',
};

interface DemoPageProps {
  searchParams?: Promise<{ nicho?: string }> | { nicho?: string };
}

export default async function DemoPage({ searchParams }: DemoPageProps) {
  const resolved = await Promise.resolve(searchParams ?? {});
  const { nicho, foiInformado } = resolverNichoDemo(resolved.nicho, 'dentista');

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#ECEFF4]" />}>
      <DemoAgendamentoClient nichoInicial={nicho} modoFocadoInicial={foiInformado} />
    </Suspense>
  );
}
