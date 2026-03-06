
-- Migration 2: Extend products table with marketplace columns

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS dispensary_id uuid REFERENCES public.dispensaries(id),
  ADD COLUMN IF NOT EXISTS external_source_id text,
  ADD COLUMN IF NOT EXISTS slug text,
  ADD COLUMN IF NOT EXISTS normalized_name text,
  ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES public.categories(id),
  ADD COLUMN IF NOT EXISTS brand_id uuid REFERENCES public.brands(id),
  ADD COLUMN IF NOT EXISTS strain_id uuid REFERENCES public.strains(id),
  ADD COLUMN IF NOT EXISTS sale_price numeric,
  ADD COLUMN IF NOT EXISTS compare_at_price numeric,
  ADD COLUMN IF NOT EXISTS effects_json jsonb DEFAULT '[]',
  ADD COLUMN IF NOT EXISTS tags_json jsonb DEFAULT '[]',
  ADD COLUMN IF NOT EXISTS last_synced_at timestamptz;

-- Full text search index on products
CREATE INDEX idx_products_search ON public.products
  USING gin(to_tsvector('english', coalesce(name,'') || ' ' || coalesce(description,'') || ' ' || coalesce(brand,'')));

CREATE INDEX idx_products_dispensary ON public.products(dispensary_id);
CREATE INDEX idx_products_category ON public.products(category);
CREATE INDEX idx_products_slug ON public.products(slug);
