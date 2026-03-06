
-- Migration 3: Deals, reviews, leads + Migration 4: Merchant & ops tables

-- Deals
CREATE TABLE public.deals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dispensary_id uuid REFERENCES public.dispensaries(id) NOT NULL,
  title text NOT NULL,
  slug text NOT NULL,
  description text,
  deal_type text DEFAULT 'percent_off',
  discount_percent numeric,
  discount_amount numeric,
  promo_code text,
  start_date timestamptz,
  end_date timestamptz,
  active boolean NOT NULL DEFAULT true,
  featured boolean NOT NULL DEFAULT false,
  image_url text,
  seo_title text,
  seo_description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Reviews
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  dispensary_id uuid REFERENCES public.dispensaries(id) NOT NULL,
  product_id uuid REFERENCES public.products(id),
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title text,
  review_text text,
  moderation_status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Leads
CREATE TABLE public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text,
  campaign text,
  dispensary_id uuid REFERENCES public.dispensaries(id),
  email text,
  phone text,
  payload_json jsonb DEFAULT '{}',
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Merchant accounts
CREATE TABLE public.merchant_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dispensary_id uuid REFERENCES public.dispensaries(id) NOT NULL,
  owner_user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  subscription_plan text NOT NULL DEFAULT 'free',
  billing_status text NOT NULL DEFAULT 'active',
  permissions_json jsonb DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Onboarding pipeline
CREATE TABLE public.onboarding_pipeline (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dispensary_id uuid REFERENCES public.dispensaries(id),
  prospect_name text NOT NULL,
  market text,
  outreach_status text NOT NULL DEFAULT 'target',
  contact_status text NOT NULL DEFAULT 'not_contacted',
  notes text,
  assigned_agent text,
  next_action_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Price snapshots
CREATE TABLE public.price_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES public.products(id) NOT NULL,
  dispensary_id uuid REFERENCES public.dispensaries(id) NOT NULL,
  price numeric NOT NULL,
  sale_price numeric,
  captured_at timestamptz NOT NULL DEFAULT now()
);

-- Menu sync logs
CREATE TABLE public.menu_sync_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dispensary_id uuid REFERENCES public.dispensaries(id) NOT NULL,
  source_type text,
  sync_status text NOT NULL DEFAULT 'pending',
  records_processed integer DEFAULT 0,
  errors_json jsonb DEFAULT '[]',
  synced_at timestamptz NOT NULL DEFAULT now()
);

-- SEO pages
CREATE TABLE public.seo_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_type text NOT NULL,
  slug text NOT NULL,
  city text,
  state text,
  target_keyword text,
  title text,
  meta_description text,
  schema_json jsonb DEFAULT '{}',
  page_payload_json jsonb DEFAULT '{}',
  canonical_url text,
  index_status text NOT NULL DEFAULT 'draft',
  last_generated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX idx_seo_pages_slug ON public.seo_pages(slug);

-- User roles (security-compliant)
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'merchant', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

-- Security definer function for role checks
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Enable RLS on all new tables
ALTER TABLE public.deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.merchant_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.onboarding_pipeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_sync_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Public read policies
CREATE POLICY "Deals are publicly readable" ON public.deals FOR SELECT USING (active = true);
CREATE POLICY "Reviews are publicly readable" ON public.reviews FOR SELECT USING (moderation_status = 'approved');
CREATE POLICY "SEO pages are publicly readable" ON public.seo_pages FOR SELECT USING (index_status = 'published');
CREATE POLICY "Price snapshots are publicly readable" ON public.price_snapshots FOR SELECT USING (true);

-- Authenticated user policies
CREATE POLICY "Users can insert reviews" ON public.reviews FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can insert leads" ON public.leads FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Anon can insert leads" ON public.leads FOR INSERT TO anon WITH CHECK (true);

-- Merchant policies
CREATE POLICY "Merchants can manage own deals" ON public.deals FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.merchant_accounts ma WHERE ma.dispensary_id = deals.dispensary_id AND ma.owner_user_id = auth.uid()));

CREATE POLICY "Merchants can view own account" ON public.merchant_accounts FOR SELECT TO authenticated
  USING (owner_user_id = auth.uid());

-- Admin policies  
CREATE POLICY "Admins can manage all dispensaries" ON public.dispensaries FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage onboarding" ON public.onboarding_pipeline FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage menu sync logs" ON public.menu_sync_logs FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage seo pages" ON public.seo_pages FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage user roles" ON public.user_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
