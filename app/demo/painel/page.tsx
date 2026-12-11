import type { Metadata } from 'next';
import { DemoPainelClient } from './demo-painel-client';
import { DEMO_NICHOS_LISTA, type DemoNichoId } from '@/lib/demo-painel-data';

export const metadata: Metadata = {
  title: 'Painel do Lojista (Modo Demo) | FlowAgenda',
  description:
    'Explore o painel administrativo, CRM Kanban e módulos especializados por nicho em modo demonstração sem alterar dados reais.',
};

interface DemoPainelPageProps {
  searchParams?: Promise<{ nicho?: string }> | { nicho?: string };
}

export default async function DemoPainelPage({ searchParams }: DemoPainelPageProps) {
  const resolved = await Promise.resolve(searchParams ?? {});
  const nichoParam = resolved.nicho;
  const nichoValido = DEMO_NICHOS_LISTA.some((item) => item.id === nichoParam)
    ? (nichoParam as DemoNichoId)
    : 'dentista';

  return <DemoPainelClient nichoInicial={nichoValido} />;
}
