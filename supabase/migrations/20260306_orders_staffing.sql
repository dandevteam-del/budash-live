-- Buddash.ai — Orders, Staffing & Subscriptions Schema
-- Phase 1 foundation tables

-- ── Cart & Orders ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS carts (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid,
  dispensary_id uuid REFERENCES dispensaries(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '7 days')
);

CREATE TABLE IF NOT EXISTS cart_items (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cart_id uuid REFERENCES carts(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  quantity int DEFAULT 1 CHECK (quantity > 0),
  unit_price numeric(10,2) NOT NULL,
  variant_json jsonb DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cart_id uuid,
  user_id uuid,
  dispensary_id uuid REFERENCES dispensaries(id) ON DELETE SET NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending','confirmed','preparing','ready','fulfilled','cancelled')),
  subtotal numeric(10,2) NOT NULL DEFAULT 0,
  platform_fee numeric(10,2) NOT NULL DEFAULT 0,
  total numeric(10,2) NOT NULL DEFAULT 0,
  fulfillment_type text DEFAULT 'pickup' CHECK (fulfillment_type IN ('pickup','delivery')),
  customer_name text,
  customer_email text,
  customer_phone text,
  routing_payload jsonb DEFAULT '{}',
  merchant_ref text,
  notes text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  quantity int NOT NULL DEFAULT 1,
  unit_price numeric(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS order_status_history (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  status text NOT NULL,
  note text,
  created_at timestamptz DEFAULT now()
);

-- ── Staffing ─────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS workers (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid,
  name text NOT NULL,
  email text,
  phone text,
  bio text,
  worker_types text[] DEFAULT '{}',
  availability_json jsonb DEFAULT '{}',
  certifications text[] DEFAULT '{}',
  status text DEFAULT 'active' CHECK (status IN ('active','inactive','suspended')),
  rating numeric(3,2) DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS staffing_requests (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  dispensary_id uuid REFERENCES dispensaries(id) ON DELETE CASCADE,
  worker_type text NOT NULL,
  shift_date date NOT NULL,
  shifts_needed int DEFAULT 1 CHECK (shifts_needed > 0),
  description text,
  status text DEFAULT 'open' CHECK (status IN ('open','filled','cancelled','completed')),
  budget_per_shift numeric(10,2),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS assignments (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  request_id uuid REFERENCES staffing_requests(id) ON DELETE CASCADE,
  worker_id uuid REFERENCES workers(id) ON DELETE CASCADE,
  dispensary_id uuid REFERENCES dispensaries(id) ON DELETE SET NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending','confirmed','completed','cancelled')),
  shift_date date,
  hours numeric(5,2),
  payout numeric(10,2),
  notes text,
  created_at timestamptz DEFAULT now()
);

-- ── Subscriptions ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  merchant_account_id uuid REFERENCES merchant_accounts(id) ON DELETE CASCADE,
  plan text DEFAULT 'starter' CHECK (plan IN ('starter','growth','enterprise')),
  status text DEFAULT 'active' CHECK (status IN ('active','cancelled','past_due','trialing')),
  stripe_sub_id text,
  period_start timestamptz,
  period_end timestamptz,
  created_at timestamptz DEFAULT now()
);

-- ── Indexes ──────────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_carts_user ON carts(user_id);
CREATE INDEX IF NOT EXISTS idx_carts_dispensary ON carts(dispensary_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_cart ON cart_items(cart_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_dispensary ON orders(dispensary_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_status_history_order ON order_status_history(order_id);
CREATE INDEX IF NOT EXISTS idx_workers_user ON workers(user_id);
CREATE INDEX IF NOT EXISTS idx_workers_types ON workers USING gin(worker_types);
CREATE INDEX IF NOT EXISTS idx_staffing_requests_dispensary ON staffing_requests(dispensary_id);
CREATE INDEX IF NOT EXISTS idx_staffing_requests_status ON staffing_requests(status);
CREATE INDEX IF NOT EXISTS idx_assignments_request ON assignments(request_id);
CREATE INDEX IF NOT EXISTS idx_assignments_worker ON assignments(worker_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_merchant ON subscriptions(merchant_account_id);

-- ── RLS Policies ─────────────────────────────────────────────────────────────

ALTER TABLE carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE staffing_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Carts: users own their carts
CREATE POLICY "Users can manage own carts" ON carts
  FOR ALL USING (auth.uid() = user_id);

-- Cart items: users own items in their carts
CREATE POLICY "Users can manage own cart items" ON cart_items
  FOR ALL USING (
    cart_id IN (SELECT id FROM carts WHERE user_id = auth.uid())
  );

-- Orders: users see own orders; dispensaries see their orders
CREATE POLICY "Users can view own orders" ON orders
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Dispensaries can view their orders" ON orders
  FOR SELECT USING (
    dispensary_id IN (
      SELECT d.id FROM dispensaries d
      JOIN merchant_accounts ma ON ma.dispensary_id = d.id
      WHERE ma.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create orders" ON orders
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Dispensaries can update order status" ON orders
  FOR UPDATE USING (
    dispensary_id IN (
      SELECT d.id FROM dispensaries d
      JOIN merchant_accounts ma ON ma.dispensary_id = d.id
      WHERE ma.user_id = auth.uid()
    )
  );

-- Order items: follow order access
CREATE POLICY "Order items follow order access" ON order_items
  FOR SELECT USING (
    order_id IN (SELECT id FROM orders WHERE user_id = auth.uid())
    OR
    order_id IN (
      SELECT o.id FROM orders o
      JOIN dispensaries d ON d.id = o.dispensary_id
      JOIN merchant_accounts ma ON ma.dispensary_id = d.id
      WHERE ma.user_id = auth.uid()
    )
  );

-- Order status history: same as order items
CREATE POLICY "Order history follows order access" ON order_status_history
  FOR SELECT USING (
    order_id IN (SELECT id FROM orders WHERE user_id = auth.uid())
    OR
    order_id IN (
      SELECT o.id FROM orders o
      JOIN dispensaries d ON d.id = o.dispensary_id
      JOIN merchant_accounts ma ON ma.dispensary_id = d.id
      WHERE ma.user_id = auth.uid()
    )
  );

-- Workers: public read, users manage own profile
CREATE POLICY "Workers are publicly visible" ON workers
  FOR SELECT USING (status = 'active');

CREATE POLICY "Workers manage own profile" ON workers
  FOR ALL USING (auth.uid() = user_id);

-- Staffing requests: public read, dispensaries manage own
CREATE POLICY "Staffing requests are public" ON staffing_requests
  FOR SELECT USING (true);

CREATE POLICY "Dispensaries manage own requests" ON staffing_requests
  FOR ALL USING (
    dispensary_id IN (
      SELECT d.id FROM dispensaries d
      JOIN merchant_accounts ma ON ma.dispensary_id = d.id
      WHERE ma.user_id = auth.uid()
    )
  );

-- Assignments: workers and dispensaries see their assignments
CREATE POLICY "Workers see own assignments" ON assignments
  FOR SELECT USING (
    worker_id IN (SELECT id FROM workers WHERE user_id = auth.uid())
  );

CREATE POLICY "Dispensaries see their assignments" ON assignments
  FOR SELECT USING (
    dispensary_id IN (
      SELECT d.id FROM dispensaries d
      JOIN merchant_accounts ma ON ma.dispensary_id = d.id
      WHERE ma.user_id = auth.uid()
    )
  );

-- Subscriptions: merchants see own subscription
CREATE POLICY "Merchants see own subscription" ON subscriptions
  FOR SELECT USING (
    merchant_account_id IN (
      SELECT id FROM merchant_accounts WHERE user_id = auth.uid()
    )
  );
