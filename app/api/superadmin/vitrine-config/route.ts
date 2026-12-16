import { NextRequest, NextResponse } from 'next/server';
import { verifySuperAdminSession } from '@/lib/admin-auth';
import { createAdminClient } from '@/utils/supabase/admin';

export async function GET() {
  const isAuth = await verifySuperAdminSession();
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data: lojistas, error } = await admin
    .from('lojistas')
    .select('id, nome_estabelecimento, slug_subdominio, configuracoes')
    .order('nome_estabelecimento', { ascending: true });

  if (error) {
    return NextResponse.json({ error: 'Erro ao carregar lojistas' }, { status: 500 });
  }

  return NextResponse.json({ lojistas: lojistas || [] });
}

export async function POST(req: NextRequest) {
  const isAuth = await verifySuperAdminSession();
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const lojistaId = String(body.lojistaId || '').trim();
  const vitrineConfig = body.vitrineConfig || {};

  if (!lojistaId) {
    return NextResponse.json({ error: 'lojistaId é obrigatório' }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data: existing, error: fetchError } = await admin
    .from('lojistas')
    .select('id, configuracoes')
    .eq('id', lojistaId)
    .maybeSingle();

  if (fetchError || !existing) {
    return NextResponse.json({ error: 'Lojista não encontrado' }, { status: 404 });
  }

  const nextConfig = {
    ...(existing.configuracoes || {}),
    vitrine_config: vitrineConfig,
  };

  const { error: updateError } = await admin
    .from('lojistas')
    .update({ configuracoes: nextConfig })
    .eq('id', lojistaId);

  if (updateError) {
    return NextResponse.json({ error: 'Erro ao salvar configuração da vitrine' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, vitrine_config: vitrineConfig });
}
