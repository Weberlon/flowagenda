import type { Metadata } from 'next';
import { DemoAgendamentoClient } from './demo-agendamento-client';
import { DEMO_NICHOS_LISTA, type DemoNichoId } from '@/lib/demo-painel-data';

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
  const nichoParam = resolved.nicho;
  const nichoValido = DEMO_NICHOS_LISTA.some((item) => item.id === nichoParam)
    ? (nichoParam as DemoNichoId)
    : 'barbearia';

  return <DemoAgendamentoClient nichoInicial={nichoValido} />;
}
