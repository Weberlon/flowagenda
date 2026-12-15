import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { resolveDashboardLojista } from '@/app/actions/dashboard';
import { obterTetoProfissionaisPlano } from '@/lib/plan-limits';

async function getAuthenticatedLojista() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: NextResponse.json({ error: 'Não autorizado' }, { status: 401 }) };
  }

  const lojista = await resolveDashboardLojista(supabase, user.id);
  if (!lojista) {
    return { error: NextResponse.json({ error: 'Estabelecimento não encontrado' }, { status: 404 }) };
  }

  return { supabase, lojista };
}

export async function GET() {
  const ctx = await getAuthenticatedLojista();
  if ('error' in ctx) return ctx.error;
  const { supabase, lojista } = ctx;

  const { data: profissionais, error } = await supabase
    .from('profissionais')
    .select('id, nome, especialidade, ativo, created_at')
    .eq('lojista_id', lojista.id)
    .order('ativo', { ascending: false })
    .order('nome', { ascending: true });

  if (error) {
    return NextResponse.json({ error: 'Erro ao carregar equipe' }, { status: 500 });
  }

  const limites = obterTetoProfissionaisPlano({
    tier: lojista.tier,
    configuracoes: lojista.configuracoes,
  });

  const ativos = (profissionais || []).filter((p: any) => p.ativo).length;

  return NextResponse.json({
    profissionais: profissionais || [],
    limites: {
      ...limites,
      ativos,
      tier: lojista.tier,
    },
  });
}

export async function POST(req: NextRequest) {
  const ctx = await getAuthenticatedLojista();
  if ('error' in ctx) return ctx.error;
  const { supabase, lojista } = ctx;

  const body = await req.json().catch(() => ({}));
  const nome = String(body.nome || '').trim();
  const especialidade = String(body.especialidade || '').trim() || null;

  if (!nome || nome.length < 2) {
    return NextResponse.json({ error: 'Informe o nome do profissional (mínimo 2 caracteres).' }, { status: 400 });
  }

  const limites = obterTetoProfissionaisPlano({
    tier: lojista.tier,
    configuracoes: lojista.configuracoes,
  });

  const { count: ativosCount, error: countError } = await supabase
    .from('profissionais')
    .select('id', { count: 'exact', head: true })
    .eq('lojista_id', lojista.id)
    .eq('ativo', true);

  if (countError) {
    return NextResponse.json({ error: 'Erro ao verificar limite da equipe' }, { status: 500 });
  }

  const ativos = ativosCount ?? 0;
  if (ativos >= limites.tetoTotal) {
    return NextResponse.json(
      {
        error: `Limite de ${limites.tetoTotal} ${limites.tetoTotal === 1 ? 'profissional ativo' : 'profissionais ativos'} atingido no seu plano.`,
        code: 'PLAN_LIMIT_REACHED',
        limites: { ...limites, ativos },
      },
      { status: 403 }
    );
  }

  const { data: created, error: insertError } = await supabase
    .from('profissionais')
    .insert({
      lojista_id: lojista.id,
      nome,
      especialidade,
      ativo: true,
    })
    .select('id, nome, especialidade, ativo, created_at')
    .single();

  if (insertError) {
    return NextResponse.json({ error: 'Erro ao cadastrar profissional' }, { status: 500 });
  }

  return NextResponse.json({ profissional: created }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const ctx = await getAuthenticatedLojista();
  if ('error' in ctx) return ctx.error;
  const { supabase, lojista } = ctx;

  const body = await req.json().catch(() => ({}));
  const id = String(body.id || '').trim();
  if (!id) {
    return NextResponse.json({ error: 'ID do profissional é obrigatório.' }, { status: 400 });
  }

  const { data: existing, error: fetchError } = await supabase
    .from('profissionais')
    .select('id, nome, especialidade, ativo')
    .eq('id', id)
    .eq('lojista_id', lojista.id)
    .maybeSingle();

  if (fetchError || !existing) {
    return NextResponse.json({ error: 'Profissional não encontrado.' }, { status: 404 });
  }

  const updates: Record<string, any> = {};
  if (typeof body.nome === 'string') {
    const nome = body.nome.trim();
    if (nome.length < 2) {
      return NextResponse.json({ error: 'Nome deve ter pelo menos 2 caracteres.' }, { status: 400 });
    }
    updates.nome = nome;
  }
  if (body.especialidade !== undefined) {
    updates.especialidade = String(body.especialidade || '').trim() || null;
  }
  if (typeof body.ativo === 'boolean') {
    if (body.ativo && !existing.ativo) {
      const limites = obterTetoProfissionaisPlano({
        tier: lojista.tier,
        configuracoes: lojista.configuracoes,
      });
      const { count: ativosCount } = await supabase
        .from('profissionais')
        .select('id', { count: 'exact', head: true })
        .eq('lojista_id', lojista.id)
        .eq('ativo', true);

      const ativos = ativosCount ?? 0;
      if (ativos >= limites.tetoTotal) {
        return NextResponse.json(
          {
            error: `Limite de ${limites.tetoTotal} ${limites.tetoTotal === 1 ? 'profissional ativo' : 'profissionais ativos'} atingido.`,
            code: 'PLAN_LIMIT_REACHED',
            limites: { ...limites, ativos },
          },
          { status: 403 }
        );
      }
    }
    updates.ativo = body.ativo;
  }

  const { data: updated, error: updateError } = await supabase
    .from('profissionais')
    .update(updates)
    .eq('id', id)
    .eq('lojista_id', lojista.id)
    .select('id, nome, especialidade, ativo, created_at')
    .single();

  if (updateError) {
    return NextResponse.json({ error: 'Erro ao atualizar profissional' }, { status: 500 });
  }

  return NextResponse.json({ profissional: updated });
}

export async function DELETE(req: NextRequest) {
  const ctx = await getAuthenticatedLojista();
  if ('error' in ctx) return ctx.error;
  const { supabase, lojista } = ctx;

  const id = req.nextUrl.searchParams.get('id')?.trim();
  if (!id) {
    return NextResponse.json({ error: 'ID do profissional é obrigatório.' }, { status: 400 });
  }

  const { error } = await supabase
    .from('profissionais')
    .delete()
    .eq('id', id)
    .eq('lojista_id', lojista.id);

  if (error) {
    return NextResponse.json(
      { error: 'Não foi possível excluir. Desative o profissional caso já possua agendamentos.' },
      { status: 409 }
    );
  }

  return NextResponse.json({ ok: true });
}
