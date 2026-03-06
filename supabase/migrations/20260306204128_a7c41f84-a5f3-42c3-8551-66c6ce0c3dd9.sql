
-- POS connector configurations per dispensary
CREATE TABLE public.pos_connectors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dispensary_id uuid NOT NULL REFERENCES public.dispensaries(id) ON DELETE CASCADE,
  connector_type text NOT NULL, -- 'dutchie', 'flowhub', 'treez', 'cova'
  api_key_encrypted text, -- stored encrypted; edge function decrypts via vault
  api_endpoint text, -- custom endpoint override
  config_json jsonb DEFAULT '{}'::jsonb, -- connector-specific config
  is_active boolean NOT NULL DEFAULT true,
  last_sync_at timestamptz,
  last_sync_status text DEFAULT 'pending',
  sync_interval_minutes integer NOT NULL DEFAULT 60,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (dispensary_id, connector_type)
);

ALTER TABLE public.pos_connectors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Merchants can manage own POS connectors"
  ON public.pos_connectors FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.merchant_accounts ma
      WHERE ma.dispensary_id = pos_connectors.dispensary_id AND ma.owner_user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage all POS connectors"
  ON public.pos_connectors FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
