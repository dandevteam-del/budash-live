
-- Category mapping rules for normalization
CREATE TABLE public.category_mapping_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_value text NOT NULL,
  canonical_category text NOT NULL,
  canonical_subcategory text,
  source_type text DEFAULT 'manual',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Unique constraint so we don't have duplicate mappings
CREATE UNIQUE INDEX idx_category_mapping_source ON public.category_mapping_rules (lower(source_value));

ALTER TABLE public.category_mapping_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Category mappings are publicly readable"
  ON public.category_mapping_rules FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage category mappings"
  ON public.category_mapping_rules FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Merchants can insert category mappings"
  ON public.category_mapping_rules FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.merchant_accounts WHERE owner_user_id = auth.uid())
  );

-- Product overrides: merchants can override synced/prefilled data
CREATE TABLE public.product_overrides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  field_name text NOT NULL,
  override_value text NOT NULL,
  overridden_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, field_name)
);

ALTER TABLE public.product_overrides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Merchants can manage own product overrides"
  ON public.product_overrides FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      JOIN public.merchant_accounts ma ON ma.dispensary_id = p.dispensary_id
      WHERE p.id = product_overrides.product_id AND ma.owner_user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage all overrides"
  ON public.product_overrides FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Inventory snapshots for tracking stock levels over time
CREATE TABLE public.inventory_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  dispensary_id uuid NOT NULL REFERENCES public.dispensaries(id) ON DELETE CASCADE,
  quantity integer NOT NULL DEFAULT 0,
  in_stock boolean NOT NULL DEFAULT true,
  captured_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.inventory_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Inventory snapshots are readable"
  ON public.inventory_snapshots FOR SELECT
  USING (true);

CREATE POLICY "Merchants can insert own inventory snapshots"
  ON public.inventory_snapshots FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.merchant_accounts ma
      WHERE ma.dispensary_id = inventory_snapshots.dispensary_id AND ma.owner_user_id = auth.uid()
    )
  );

-- Add source_type to products if not already present (it exists but let's ensure)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'source_type') THEN
    ALTER TABLE public.products ADD COLUMN source_type text DEFAULT 'manual';
  END IF;
END $$;

-- Add approval_status for Mode C prefill workflow
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'approval_status') THEN
    ALTER TABLE public.products ADD COLUMN approval_status text DEFAULT 'approved';
  END IF;
END $$;

-- Seed default category mapping rules
INSERT INTO public.category_mapping_rules (source_value, canonical_category, canonical_subcategory, source_type) VALUES
  ('flower', 'Flower', NULL, 'system'),
  ('bud', 'Flower', NULL, 'system'),
  ('buds', 'Flower', NULL, 'system'),
  ('indica', 'Flower', 'Indica', 'system'),
  ('sativa', 'Flower', 'Sativa', 'system'),
  ('hybrid', 'Flower', 'Hybrid', 'system'),
  ('pre-roll', 'Pre-Rolls', NULL, 'system'),
  ('pre-rolls', 'Pre-Rolls', NULL, 'system'),
  ('preroll', 'Pre-Rolls', NULL, 'system'),
  ('prerolls', 'Pre-Rolls', NULL, 'system'),
  ('joint', 'Pre-Rolls', NULL, 'system'),
  ('joints', 'Pre-Rolls', NULL, 'system'),
  ('edible', 'Edibles', NULL, 'system'),
  ('edibles', 'Edibles', NULL, 'system'),
  ('gummy', 'Edibles', 'Gummies', 'system'),
  ('gummies', 'Edibles', 'Gummies', 'system'),
  ('chocolate', 'Edibles', 'Chocolates', 'system'),
  ('beverage', 'Edibles', 'Beverages', 'system'),
  ('beverages', 'Edibles', 'Beverages', 'system'),
  ('concentrate', 'Concentrates', NULL, 'system'),
  ('concentrates', 'Concentrates', NULL, 'system'),
  ('wax', 'Concentrates', 'Wax', 'system'),
  ('shatter', 'Concentrates', 'Shatter', 'system'),
  ('live resin', 'Concentrates', 'Live Resin', 'system'),
  ('rosin', 'Concentrates', 'Rosin', 'system'),
  ('badder', 'Concentrates', 'Badder', 'system'),
  ('diamonds', 'Concentrates', 'Diamonds', 'system'),
  ('vape', 'Vapes', NULL, 'system'),
  ('vapes', 'Vapes', NULL, 'system'),
  ('cartridge', 'Vapes', 'Cartridges', 'system'),
  ('cartridges', 'Vapes', 'Cartridges', 'system'),
  ('cart', 'Vapes', 'Cartridges', 'system'),
  ('carts', 'Vapes', 'Cartridges', 'system'),
  ('disposable', 'Vapes', 'Disposables', 'system'),
  ('pod', 'Vapes', 'Pods', 'system'),
  ('topical', 'Topicals', NULL, 'system'),
  ('topicals', 'Topicals', NULL, 'system'),
  ('tincture', 'Tinctures', NULL, 'system'),
  ('tinctures', 'Tinctures', NULL, 'system'),
  ('accessory', 'Accessories', NULL, 'system'),
  ('accessories', 'Accessories', NULL, 'system'),
  ('gear', 'Accessories', NULL, 'system'),
  ('seeds', 'Seeds', NULL, 'system'),
  ('seed', 'Seeds', NULL, 'system')
ON CONFLICT DO NOTHING;

-- Storage bucket for menu CSV uploads and product images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('menu-uploads', 'menu-uploads', false, 10485760, ARRAY['text/csv', 'application/vnd.ms-excel', 'image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- Storage RLS: merchants can upload to their dispensary folder
CREATE POLICY "Merchants can upload menu files"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'menu-uploads' AND
    EXISTS (SELECT 1 FROM public.merchant_accounts WHERE owner_user_id = auth.uid())
  );

CREATE POLICY "Merchants can view own uploads"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'menu-uploads' AND
    EXISTS (SELECT 1 FROM public.merchant_accounts WHERE owner_user_id = auth.uid())
  );
