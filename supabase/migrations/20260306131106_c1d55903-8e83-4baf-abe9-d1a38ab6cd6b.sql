
-- Migration 1: Core marketplace tables

-- Dispensaries
CREATE TABLE public.dispensaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  legal_name text,
  description text,
  short_description text,
  license_number text,
  verification_status text NOT NULL DEFAULT 'unverified',
  featured boolean NOT NULL DEFAULT false,
  address_1 text,
  address_2 text,
  city text NOT NULL,
  state text NOT NULL DEFAULT 'MI',
  postal_code text,
  latitude numeric,
  longitude numeric,
  phone text,
  email text,
  website text,
  hours_json jsonb DEFAULT '{}',
  pickup_available boolean NOT NULL DEFAULT false,
  delivery_available boolean NOT NULL DEFAULT false,
  medical_available boolean NOT NULL DEFAULT false,
  recreational_available boolean NOT NULL DEFAULT true,
  logo_url text,
  hero_image_url text,
  cover_image_url text,
  seo_title text,
  seo_description text,
  canonical_url text,
  rating numeric DEFAULT 0,
  review_count integer DEFAULT 0,
  delivery_fee numeric DEFAULT 0,
  delivery_time text,
  free_delivery_min numeric,
  status text NOT NULL DEFAULT 'active',
  claimed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Categories
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  parent_id uuid REFERENCES public.categories(id),
  description text,
  icon text,
  sort_order integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Brands
CREATE TABLE public.brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  website text,
  logo_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Strains
CREATE TABLE public.strains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  type text, -- indica, sativa, hybrid
  thc_avg numeric,
  cbd_avg numeric,
  description text,
  effects_json jsonb DEFAULT '[]',
  flavors_json jsonb DEFAULT '[]',
  lineage_json jsonb DEFAULT '{}',
  aliases_json jsonb DEFAULT '[]',
  seo_title text,
  seo_description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Full text search index on dispensaries
CREATE INDEX idx_dispensaries_search ON public.dispensaries
  USING gin(to_tsvector('english', coalesce(name,'') || ' ' || coalesce(description,'') || ' ' || coalesce(city,'')));

CREATE INDEX idx_dispensaries_city ON public.dispensaries(city);
CREATE INDEX idx_dispensaries_slug ON public.dispensaries(slug);
CREATE INDEX idx_strains_slug ON public.strains(slug);

-- Enable RLS
ALTER TABLE public.dispensaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strains ENABLE ROW LEVEL SECURITY;

-- Public read policies
CREATE POLICY "Dispensaries are publicly readable" ON public.dispensaries FOR SELECT USING (true);
CREATE POLICY "Categories are publicly readable" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Brands are publicly readable" ON public.brands FOR SELECT USING (true);
CREATE POLICY "Strains are publicly readable" ON public.strains FOR SELECT USING (true);
