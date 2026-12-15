/**
 * ==============================================================================
 * FlowAgenda — Subcontas Asaas (/v3/accounts) & Split Automático
 * Arquivo: lib/asaas-subconta.ts
 * ==============================================================================
 */

export interface CreateAsaasSubaccountInput {
  name: string;
  email: string;
  cpfCnpj: string;
  mobilePhone: string;
  incomeValue?: number;
  address?: string;
  addressNumber?: string;
  province?: string;
  postalCode?: string;
}

export interface AsaasSubaccountResult {
  id: string;
  walletId: string;
  apiKey?: string;
  accountNumber?: {
    agency?: string;
    account?: string;
    accountDigit?: string;
  };
}

export interface AsaasSplitItem {
  walletId: string;
  percentualValue?: number;
  fixedValue?: number;
}

function getAsaasConfig() {
  const asaasUrl = (process.env.ASAAS_API_URL || 'https://sandbox.asaas.com/api/v3').replace(/\/+$/, '');
  const apiKey = process.env.ASAAS_API_KEY || '';
  return { asaasUrl, apiKey };
}

/**
 * Cria uma subconta no Asaas (/v3/accounts) para o lojista receber via Split Automático.
 */
export async function createAsaasSubaccount(
  input: CreateAsaasSubaccountInput
): Promise<AsaasSubaccountResult> {
  const { asaasUrl, apiKey } = getAsaasConfig();
  const cpfCnpjClean = input.cpfCnpj.replace(/\D/g, '');
  const phoneClean = input.mobilePhone.replace(/\D/g, '');

  if (!apiKey) {
    console.warn('[Asaas Subconta] ASAAS_API_KEY ausente. Retornando subconta mock.');
    return {
      id: `acc_mock_${Date.now()}`,
      walletId: `wal_mock_${cpfCnpjClean.slice(-6) || '000000'}`,
    };
  }

  const response = await fetch(`${asaasUrl}/accounts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      access_token: apiKey,
    },
    body: JSON.stringify({
      name: input.name,
      email: input.email,
      cpfCnpj: cpfCnpjClean,
      mobilePhone: phoneClean,
      incomeValue: input.incomeValue ?? 5000,
      address: input.address || 'Av. Paulista',
      addressNumber: input.addressNumber || '1000',
      province: input.province || 'Bela Vista',
      postalCode: (input.postalCode || '01310100').replace(/\D/g, ''),
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Falha ao criar subconta no Asaas (HTTP ${response.status}): ${errText}`);
  }

  const json = (await response.json()) as AsaasSubaccountResult;
  return json;
}

/**
 * Monta o array de split para cobranças Pix:
 * o lojista recebe (100 - platformFeePercent)% na sua walletId e a plataforma retém a taxa.
 */
export function buildPixSplitPayload(
  lojistaWalletId: string | null | undefined,
  platformFeePercent = 3
): AsaasSplitItem[] | undefined {
  if (!lojistaWalletId) return undefined;
  const lojistaPercent = Math.max(1, Math.min(99, 100 - platformFeePercent));
  return [
    {
      walletId: lojistaWalletId,
      percentualValue: lojistaPercent,
    },
  ];
}
