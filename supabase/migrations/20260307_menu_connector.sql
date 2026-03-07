-- Menu Connector Layer
-- Mode A: Direct POS integration (Dutchie, Flowhub, Treez, Cova)
-- Mode B: Merchant-managed import (CSV, manual, image upload)
-- Mode C: Temporary public-source prefill (requires merchant approval)

-- ── POS Integration Credentials ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pos_integrations (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  dispensary_id uuid REFERENCES dispensaries(id) ON DELETE CASCADE,
  pos_source text NOT NULL CHECK (pos_source IN ('dutchie','flowhub','treez','cova','jane','blaze','greenline','other')),
  api_key_encrypted text,
  api_endpoint text,
  location_id text,
  store_id text,
  status text DEFAULT 'pending' CHECK (status IN ('pending','connected','error','disconnected')),
  last_sync_attempt_at timestamptz,
  last_sync_success_at timestamptz,
  error_message text,
  config_json jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(dispensary_id, pos_source)
);

-- ── Extended Menu Products (canonical schema for all 3 ingestion modes) ─────
CREATE TABLE IF NOT EXISTS menu_products (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  dispensary_id uuid REFERENCES dispensaries(id) ON DELETE CASCADE NOT NULL,
  -- Source tracking
  external_source_id text,
  source_type text DEFAULT 'manual' CHECK (source_type IN ('dutchie','flowhub','treez','cova','csv','manual','public_scrape','jane','blaze')),
  mode text DEFAULT 'B' CHECK (mode IN ('A','B','C')),
  -- Core product identity
  product_name text NOT NULL,
  normalized_name text GENERATED ALWAYS AS (lower(trim(regexp_replace(product_name, '[^a-zA-Z0-9\s]', '', 'g')))) STORED,
  sku text,
  barcode text,
  -- Classification
  category text,
  subcategory text,
  brand text,
  strain text,
  strain_type text CHECK (strain_type IN ('indica','sativa','hybrid','cbd','unknown')),
  -- Lab data
  thc_percent numeric(5,2),
  cbd_percent numeric(5,2),
  cbn_percent numeric(5,2),
  terpenes_json jsonb DEFAULT '{}',
  -- Sizing
  size_value numeric(8,3),
  size_unit text CHECK (size_unit IN ('g','oz','mg','ml','pack','each','ct')),
  size_display text,
  -- Pricing
  price numeric(8,2) NOT NULL DEFAULT 0,
  sale_price numeric(8,2),
  compare_at_price numeric(8,2),
  member_price numeric(8,2),
  -- Inventory
  inventory_quantity int,
  inventory_status text DEFAULT 'in_stock' CHECK (inventory_status IN ('in_stock','low_stock','out_of_stock','discontinued')),
  -- Content
  image_url text,
  image_urls jsonb DEFAULT '[]',
  description text,
  effects_json jsonb DEFAULT '[]',
  tags_json jsonb DEFAULT '[]',
  -- Mode C approval workflow
  requires_approval boolean DEFAULT false,
  approved_at timestamptz,
  approved_by uuid,
  -- Sync metadata
  last_synced_at timestamptz DEFAULT now(),
  freshness_minutes int GENERATED ALWAYS AS (
    EXTRACT(EPOCH FROM (now() - last_synced_at)) / 60
  )::int STORED,
  is_active boolean DEFAULT true,
  -- Merchant overrides (Mode B can override Mode A/C data)
  merchant_override_name text,
  merchant_override_price numeric(8,2),
  merchant_override_description text,
  merchant_override_image_url text,
  -- Timestamps
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ── Price History ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS price_history (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  menu_product_id uuid REFERENCES menu_products(id) ON DELETE CASCADE,
  dispensary_id uuid REFERENCES dispensaries(id) ON DELETE CASCADE,
  price numeric(8,2) NOT NULL,
  sale_price numeric(8,2),
  recorded_at timestamptz DEFAULT now(),
  source_type text
);

-- ── Inventory Snapshots ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS inventory_snapshots (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  dispensary_id uuid REFERENCES dispensaries(id) ON DELETE CASCADE,
  snapshot_at timestamptz DEFAULT now(),
  total_products int DEFAULT 0,
  in_stock int DEFAULT 0,
  low_stock int DEFAULT 0,
  out_of_stock int DEFAULT 0,
  snapshot_json jsonb DEFAULT '{}'
);

-- ── Category Mapping Rules ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS category_mapping_rules (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  dispensary_id uuid REFERENCES dispensaries(id) ON DELETE CASCADE,
  pos_source text NOT NULL,
  source_category text NOT NULL,
  mapped_category text NOT NULL,
  mapped_subcategory text,
  is_global boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE(dispensary_id, pos_source, source_category)
);

-- ── Merchant Override Fields Log ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS merchant_override_fields (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  menu_product_id uuid REFERENCES menu_products(id) ON DELETE CASCADE,
  dispensary_id uuid REFERENCES dispensaries(id) ON DELETE CASCADE,
  field_name text NOT NULL,
  original_value text,
  override_value text,
  overridden_by uuid,
  overridden_at timestamptz DEFAULT now()
);

-- ── CSV Import Jobs ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS csv_import_jobs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  dispensary_id uuid REFERENCES dispensaries(id) ON DELETE CASCADE,
  filename text NOT NULL,
  file_url text,
  status text DEFAULT 'pending' CHECK (status IN ('pending','processing','completed','failed')),
  total_rows int DEFAULT 0,
  imported_rows int DEFAULT 0,
  skipped_rows int DEFAULT 0,
  error_rows int DEFAULT 0,
  errors_json jsonb DEFAULT '[]',
  column_mapping_json jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

-- ── Closing CRM (prospects for B2B sales) ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS closing_prospects (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  dispensary_name text NOT NULL,
  dispensary_slug text,
  contact_name text,
  contact_email text,
  contact_phone text,
  market text,
  city text,
  state text,
  pos_system text,
  estimated_monthly_revenue numeric(12,2),
  demo_sent_at timestamptz,
  demo_url text,
  demo_viewed_at timestamptz,
  demo_view_count int DEFAULT 0,
  stage text DEFAULT 'prospect' CHECK (stage IN ('prospect','demo_sent','demo_viewed','follow_up','negotiating','closed_won','closed_lost')),
  assigned_to text,
  notes text,
  closed_at timestamptz,
  mrr numeric(8,2),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ── Indexes ───────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_menu_products_dispensary ON menu_products(dispensary_id);
CREATE INDEX IF NOT EXISTS idx_menu_products_category ON menu_products(category);
CREATE INDEX IF NOT EXISTS idx_menu_products_source ON menu_products(source_type, last_synced_at);
CREATE INDEX IF NOT EXISTS idx_menu_products_active ON menu_products(dispensary_id, is_active, category);
CREATE INDEX IF NOT EXISTS idx_menu_products_approval ON menu_products(dispensary_id, requires_approval);
CREATE INDEX IF NOT EXISTS idx_price_history_product ON price_history(menu_product_id, recorded_at);
CREATE INDEX IF NOT EXISTS idx_pos_integrations_dispensary ON pos_integrations(dispensary_id);
CREATE INDEX IF NOT EXISTS idx_closing_prospects_stage ON closing_prospects(stage);

-- Full-text search on menu products
CREATE INDEX IF NOT EXISTS idx_menu_products_search ON menu_products
  USING gin(to_tsvector('english', coalesce(product_name,'') || ' ' || coalesce(brand,'') || ' ' || coalesce(strain,'')));

-- ── RLS ───────────────────────────────────────────────────────────────────────
ALTER TABLE menu_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE category_mapping_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE merchant_override_fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE csv_import_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE closing_prospects ENABLE ROW LEVEL SECURITY;

-- Public can read active, approved menu products
CREATE POLICY "menu_products_public_read" ON menu_products
  FOR SELECT USING (is_active = true AND (requires_approval = false OR approved_at IS NOT NULL));

-- Merchants manage their own products
CREATE POLICY "menu_products_merchant_manage" ON menu_products
  FOR ALL USING (
    dispensary_id IN (
      SELECT dispensary_id FROM merchant_accounts WHERE owner_user_id = auth.uid()
    )
  );

-- Admins see everything
CREATE POLICY "menu_products_admin_all" ON menu_products
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "pos_integrations_merchant" ON pos_integrations
  FOR ALL USING (
    dispensary_id IN (
      SELECT dispensary_id FROM merchant_accounts WHERE owner_user_id = auth.uid()
    )
  );

CREATE POLICY "pos_integrations_admin" ON pos_integrations
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "csv_jobs_merchant" ON csv_import_jobs
  FOR ALL USING (
    dispensary_id IN (
      SELECT dispensary_id FROM merchant_accounts WHERE owner_user_id = auth.uid()
    )
  );

CREATE POLICY "closing_prospects_admin" ON closing_prospects
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));
