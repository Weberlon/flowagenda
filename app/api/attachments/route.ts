import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { createAdminClient } from '@/utils/supabase/admin';
import { resolveDashboardLojista } from '@/app/actions/dashboard';

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

  const lojista = await resolveDashboardLojista(supabase, user.id);
  if (!lojista) return NextResponse.json({ error: 'Estabelecimento não encontrado' }, { status: 404 });

  const clienteId = req.nextUrl.searchParams.get('clienteId')?.trim();
  if (!clienteId) return NextResponse.json({ error: 'clienteId obrigatório' }, { status: 400 });

  const { data: items, error } = await supabase
    .from('patient_attachments')
    .select('*')
    .eq('tenant_id', lojista.id)
    .eq('cliente_id', clienteId)
    .order('criado_em', { ascending: false });

  if (error) return NextResponse.json({ error: 'Erro ao listar anexos' }, { status: 500 });

  const admin = createAdminClient();
  const withUrls = await Promise.all(
    (items || []).map(async (item: any) => {
      const { data: signed } = await admin.storage
        .from('clinical-attachments')
        .createSignedUrl(item.storage_path, 300);
      return { ...item, signed_url: signed?.signedUrl || null };
    })
  );

  return NextResponse.json({ attachments: withUrls });
}

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

  const lojista = await resolveDashboardLojista(supabase, user.id);
  if (!lojista) return NextResponse.json({ error: 'Estabelecimento não encontrado' }, { status: 404 });

  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  const clienteId = String(formData.get('clienteId') || '').trim();
  const categoria = String(formData.get('categoria') || 'geral').trim();
  const observacao = String(formData.get('observacao') || '').trim() || null;

  if (!file || !clienteId) {
    return NextResponse.json({ error: 'Arquivo e clienteId são obrigatórios' }, { status: 400 });
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${lojista.id}/${clienteId}/${Date.now()}_${safeName}`;
  const admin = createAdminClient();

  const { error: uploadError } = await admin.storage
    .from('clinical-attachments')
    .upload(storagePath, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    return NextResponse.json({ error: `Falha no upload: ${uploadError.message}` }, { status: 500 });
  }

  const { data: inserted, error: dbError } = await supabase
    .from('patient_attachments')
    .insert({
      tenant_id: lojista.id,
      cliente_id: clienteId,
      categoria,
      nome_arquivo: file.name,
      storage_path: storagePath,
      tamanho_bytes: file.size,
      observacao,
    })
    .select('*')
    .single();

  if (dbError) {
    return NextResponse.json({ error: 'Erro ao registrar anexo no banco' }, { status: 500 });
  }

  const { data: signed } = await admin.storage
    .from('clinical-attachments')
    .createSignedUrl(storagePath, 300);

  return NextResponse.json({
    attachment: { ...inserted, signed_url: signed?.signedUrl || null },
  });
}

export async function DELETE(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

  const lojista = await resolveDashboardLojista(supabase, user.id);
  if (!lojista) return NextResponse.json({ error: 'Estabelecimento não encontrado' }, { status: 404 });

  const id = req.nextUrl.searchParams.get('id')?.trim();
  if (!id) return NextResponse.json({ error: 'ID obrigatório' }, { status: 400 });

  const { data: item } = await supabase
    .from('patient_attachments')
    .select('id, storage_path')
    .eq('id', id)
    .eq('tenant_id', lojista.id)
    .maybeSingle();

  if (!item) return NextResponse.json({ error: 'Anexo não encontrado' }, { status: 404 });

  const admin = createAdminClient();
  await admin.storage.from('clinical-attachments').remove([item.storage_path]);
  await supabase.from('patient_attachments').delete().eq('id', id).eq('tenant_id', lojista.id);

  return NextResponse.json({ ok: true });
}
