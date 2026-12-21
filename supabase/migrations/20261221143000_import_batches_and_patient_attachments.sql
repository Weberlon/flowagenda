-- ==============================================================================
-- FlowAgenda — Etapa 1/3: Migração de Dados (import_batches) e Anexos (patient_attachments)
-- Arquivo: supabase/migrations/20261221143000_import_batches_and_patient_attachments.sql
--
-- INSTRUÇÃO OBRIGATÓRIA DE STORAGE (Supabase Dashboard -> Storage):
--   1. Criar o bucket PRIVADO chamado: clinical-attachments
--   2. Manter "Public bucket" DESMARCADO (acesso exclusivamente via URL assinada).
--   3. Restringir leitura/escrita por tenant_id no prefixo do path: <tenant_id>/<cliente_id>/...
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.import_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.lojistas(id) ON DELETE CASCADE,
  tipo text NOT NULL,
  total_linhas integer NOT NULL DEFAULT 0,
  importados integer NOT NULL DEFAULT 0,
  duplicados integer NOT NULL DEFAULT 0,
  erros integer NOT NULL DEFAULT 0,
  criado_em timestamptz NOT NULL DEFAULT now(),
  criado_por uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_import_batches_tenant_id ON public.import_batches(tenant_id);

ALTER TABLE public.import_batches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "import_batches_tenant_isolation" ON public.import_batches;
CREATE POLICY "import_batches_tenant_isolation"
  ON public.import_batches
  FOR ALL
  USING (
    tenant_id IN (
      SELECT id FROM public.lojistas WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    tenant_id IN (
      SELECT id FROM public.lojistas WHERE user_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS public.patient_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.lojistas(id) ON DELETE CASCADE,
  cliente_id uuid NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
  categoria text NOT NULL DEFAULT 'geral',
  nome_arquivo text NOT NULL,
  storage_path text NOT NULL,
  tamanho_bytes bigint NOT NULL DEFAULT 0,
  observacao text,
  criado_em timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_patient_attachments_tenant_cliente
  ON public.patient_attachments(tenant_id, cliente_id);

ALTER TABLE public.patient_attachments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "patient_attachments_tenant_isolation" ON public.patient_attachments;
CREATE POLICY "patient_attachments_tenant_isolation"
  ON public.patient_attachments
  FOR ALL
  USING (
    tenant_id IN (
      SELECT id FROM public.lojistas WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    tenant_id IN (
      SELECT id FROM public.lojistas WHERE user_id = auth.uid()
    )
  );
