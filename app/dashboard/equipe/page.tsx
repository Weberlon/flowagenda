import { createClient } from '@/utils/supabase/server';
import { resolveDashboardLojista } from '@/app/actions/dashboard';
import { obterTetoProfissionaisPlano } from '@/lib/plan-limits';
import { EquipeClient } from './equipe-client';

export default async function EquipePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const lojista = user ? await resolveDashboardLojista(supabase, user.id) : null;

  if (!lojista) {
    return (
      <div className="rounded-2xl border border-[#3B4252] bg-[#2E3440] p-6 text-sm text-[#D8DEE9]">
        Estabelecimento não encontrado.
      </div>
    );
  }

  const { data: profissionais } = await supabase
    .from('profissionais')
    .select('id, nome, especialidade, ativo, created_at')
    .eq('lojista_id', lojista.id)
    .order('ativo', { ascending: false })
    .order('nome', { ascending: true });

  const limites = obterTetoProfissionaisPlano({
    tier: lojista.tier,
    configuracoes: lojista.configuracoes,
  });

  return (
    <EquipeClient
      initialProfissionais={profissionais || []}
      limites={{
        ...limites,
        tier: lojista.tier || 'tier_1',
      }}
      nomeEstabelecimento={lojista.nome_estabelecimento}
    />
  );
}
