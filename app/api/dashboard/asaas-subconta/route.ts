import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { resolveDashboardLojista } from '@/app/actions/dashboard';
import { createAsaasSubaccount } from '@/lib/asaas-subconta';

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  const lojista = await resolveDashboardLojista(supabase, user.id);
  if (!lojista) {
    return NextResponse.json({ error: 'Estabelecimento não encontrado' }, { status: 404 });
  }

  const subconta = lojista.configuracoes?.asaas_subconta || null;
  return NextResponse.json({ subconta });
}

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  const lojista = await resolveDashboardLojista(supabase, user.id);
  if (!lojista) {
    return NextResponse.json({ error: 'Estabelecimento não encontrado' }, { status: 404 });
  }

  if (lojista.configuracoes?.asaas_subconta?.walletId) {
    return NextResponse.json({
      subconta: lojista.configuracoes.asaas_subconta,
      alreadyExists: true,
    });
  }

  const body = await req.json().catch(() => ({}));
  const name = String(body.name || lojista.nome_estabelecimento || '').trim();
  const email = String(body.email || user.email || '').trim();
  const cpfCnpj = String(body.cpfCnpj || '').replace(/\D/g, '');
  const mobilePhone = String(body.mobilePhone || '').replace(/\D/g, '');

  if (!name || !email || (cpfCnpj.length !== 11 && cpfCnpj.length !== 14) || mobilePhone.length < 10) {
    return NextResponse.json(
      { error: 'Informe nome, e-mail, CPF/CNPJ válido e celular com DDD.' },
      { status: 400 }
    );
  }

  try {
    const result = await createAsaasSubaccount({
      name,
      email,
      cpfCnpj,
      mobilePhone,
      incomeValue: Number(body.incomeValue) || 5000,
    });

    const subcontaData = {
      accountId: result.id,
      walletId: result.walletId,
      status: 'ativa',
      createdAt: new Date().toISOString(),
    };

    const nextConfig = {
      ...(lojista.configuracoes || {}),
      asaas_subconta: subcontaData,
    };

    const { error: updateError } = await supabase
      .from('lojistas')
      .update({ configuracoes: nextConfig })
      .eq('id', lojista.id);

    if (updateError) {
      return NextResponse.json({ error: 'Subconta criada, mas falhou ao salvar no painel.' }, { status: 500 });
    }

    return NextResponse.json({ subconta: subcontaData }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Erro ao criar subconta no Asaas.' },
      { status: 502 }
    );
  }
}
