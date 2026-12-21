import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { createAdminClient } from '@/utils/supabase/admin';
import { verifySuperAdminSession } from '@/lib/admin-auth';
import { resolveDashboardLojista } from '@/app/actions/dashboard';

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isSuperAdmin = await verifySuperAdminSession();
  if (!user && !isSuperAdmin) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const requestedTenantId = String(body.tenantId || '').trim();
  const conflictRule = String(body.conflictRule || 'ignorar');
  const rows = Array.isArray(body.rows) ? body.rows : [];

  let tenantId = requestedTenantId;
  if (!isSuperAdmin) {
    const lojista = user ? await resolveDashboardLojista(supabase, user.id) : null;
    if (!lojista) {
      return NextResponse.json({ error: 'Estabelecimento não encontrado' }, { status: 404 });
    }
    tenantId = lojista.id;
  }

  if (!tenantId) {
    return NextResponse.json({ error: 'tenantId é obrigatório' }, { status: 400 });
  }

  const admin = createAdminClient();
  let importados = 0;
  let duplicados = 0;
  const erros: { linha: number; motivo: string; dados: string }[] = [];

  for (const row of rows) {
    const nome = String(row.nome || '').trim();
    const telefone = String(row.telefone || '').replace(/\D/g, '');
    const email = row.email ? String(row.email).trim() : null;

    if (!nome || telefone.length < 10) {
      erros.push({
        linha: Number(row.linha) || 0,
        motivo: 'Nome ou telefone inválido',
        dados: `${nome} | ${telefone}`,
      });
      continue;
    }

    const { data: existing } = await admin
      .from('clientes')
      .select('id, nome, email')
      .eq('lojista_id', tenantId)
      .eq('telefone_whatsapp', telefone)
      .maybeSingle();

    if (existing) {
      duplicados++;
      if (conflictRule === 'atualizar') {
        await admin
          .from('clientes')
          .update({ nome, email })
          .eq('id', existing.id)
          .eq('lojista_id', tenantId);
      } else if (conflictRule === 'mesclar' && !existing.email && email) {
        await admin
          .from('clientes')
          .update({ email })
          .eq('id', existing.id)
          .eq('lojista_id', tenantId);
      }
      continue;
    }

    const { error: insertErr } = await admin.from('clientes').insert({
      lojista_id: tenantId,
      nome,
      telefone_whatsapp: telefone,
      email,
    });

    if (insertErr) {
      erros.push({
        linha: Number(row.linha) || 0,
        motivo: insertErr.message,
        dados: `${nome} | ${telefone}`,
      });
    } else {
      importados++;
    }
  }

  await admin.from('import_batches').insert({
    tenant_id: tenantId,
    tipo: 'clientes_csv',
    total_linhas: rows.length,
    importados,
    duplicados,
    erros: erros.length,
    criado_por: user?.id || null,
  });

  return NextResponse.json({ importados, duplicados, erros });
}
