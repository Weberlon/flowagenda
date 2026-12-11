import type { Metadata } from 'next';
import { Suspense } from 'react';
import { DemoPainelClient } from './demo-painel-client';
import { resolverNichoDemo } from '@/lib/demo-painel-data';

export const dynamic = 'force-dynamic';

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
  const { nicho } = resolverNichoDemo(resolved.nicho, 'dentista');

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#2E3440]" />}>
      <DemoPainelClient nichoInicial={nicho} />
    </Suspense>
  );
}
