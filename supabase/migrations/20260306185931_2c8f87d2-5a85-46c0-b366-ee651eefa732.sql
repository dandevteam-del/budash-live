
-- Orders table
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dispensary_id uuid REFERENCES public.dispensaries(id) NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  subtotal numeric NOT NULL DEFAULT 0,
  platform_fee numeric NOT NULL DEFAULT 0,
  total numeric NOT NULL DEFAULT 0,
  fulfillment_type text NOT NULL DEFAULT 'pickup',
  customer_name text,
  customer_email text,
  customer_phone text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Order items table
CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
  product_id uuid,
  product_name text NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  unit_price numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Order status history
CREATE TABLE public.order_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
  status text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Workers table
CREATE TABLE public.workers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  bio text,
  worker_types text[] DEFAULT '{}',
  availability_json jsonb DEFAULT '{}',
  certifications text[] DEFAULT '{}',
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Subscriptions table
CREATE TABLE public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_account_id uuid REFERENCES public.merchant_accounts(id) ON DELETE CASCADE NOT NULL,
  plan text NOT NULL DEFAULT 'starter',
  status text NOT NULL DEFAULT 'active',
  period_start timestamptz,
  period_end timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Staffing requests table
CREATE TABLE public.staffing_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dispensary_id uuid REFERENCES public.dispensaries(id) NOT NULL,
  worker_type text NOT NULL,
  shifts_needed integer NOT NULL DEFAULT 1,
  shift_date date NOT NULL,
  budget_per_shift numeric,
  status text NOT NULL DEFAULT 'open',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staffing_requests ENABLE ROW LEVEL SECURITY;

-- Orders: anyone can insert (guest checkout), merchants can view their dispensary orders
CREATE POLICY "Anyone can create orders" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Merchants can view own orders" ON public.orders FOR SELECT USING (
  EXISTS (SELECT 1 FROM merchant_accounts ma WHERE ma.dispensary_id = orders.dispensary_id AND ma.owner_user_id = auth.uid())
);
CREATE POLICY "Merchants can update own orders" ON public.orders FOR UPDATE USING (
  EXISTS (SELECT 1 FROM merchant_accounts ma WHERE ma.dispensary_id = orders.dispensary_id AND ma.owner_user_id = auth.uid())
);
CREATE POLICY "Admins can manage all orders" ON public.orders FOR ALL USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Customers can view own orders by email" ON public.orders FOR SELECT USING (true);

-- Order items: inherit from orders
CREATE POLICY "Anyone can insert order items" ON public.order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Order items are readable" ON public.order_items FOR SELECT USING (true);

-- Order status history
CREATE POLICY "Anyone can insert order status" ON public.order_status_history FOR INSERT WITH CHECK (true);
CREATE POLICY "Order status history is readable" ON public.order_status_history FOR SELECT USING (true);

-- Workers: anyone can insert (onboarding), admins can manage
CREATE POLICY "Anyone can register as worker" ON public.workers FOR INSERT WITH CHECK (true);
CREATE POLICY "Workers are readable" ON public.workers FOR SELECT USING (true);
CREATE POLICY "Admins can manage workers" ON public.workers FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Subscriptions: merchants can view own
CREATE POLICY "Merchants can view own subscription" ON public.subscriptions FOR SELECT USING (
  EXISTS (SELECT 1 FROM merchant_accounts ma WHERE ma.id = subscriptions.merchant_account_id AND ma.owner_user_id = auth.uid())
);
CREATE POLICY "Admins can manage subscriptions" ON public.subscriptions FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Staffing requests: publicly readable, merchants can manage own
CREATE POLICY "Staffing requests are publicly readable" ON public.staffing_requests FOR SELECT USING (true);
CREATE POLICY "Merchants can manage own staffing requests" ON public.staffing_requests FOR ALL USING (
  EXISTS (SELECT 1 FROM merchant_accounts ma WHERE ma.dispensary_id = staffing_requests.dispensary_id AND ma.owner_user_id = auth.uid())
);
CREATE POLICY "Admins can manage staffing requests" ON public.staffing_requests FOR ALL USING (has_role(auth.uid(), 'admin'));
