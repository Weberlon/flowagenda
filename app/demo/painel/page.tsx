import type { Metadata } from 'next';
import { DemoPainelClient } from './demo-painel-client';

export const metadata: Metadata = {
  title: 'Painel do Lojista (Modo Demo) | FlowAgenda',
  description:
    'Explore o painel administrativo, CRM Kanban e módulos especializados por nicho em modo demonstração sem alterar dados reais.',
};

export default function DemoPainelPage() {
  return <DemoPainelClient />;
}
