
CREATE TABLE public.products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  brand TEXT,
  category TEXT NOT NULL DEFAULT 'Flower',
  subcategory TEXT,
  strain_type TEXT CHECK (strain_type IN ('Indica', 'Sativa', 'Hybrid', 'CBD')),
  thc_percentage NUMERIC(5,2),
  cbd_percentage NUMERIC(5,2),
  price NUMERIC(10,2) NOT NULL,
  weight TEXT,
  description TEXT,
  image_url TEXT,
  in_stock BOOLEAN NOT NULL DEFAULT true,
  stock_quantity INTEGER NOT NULL DEFAULT 0,
  featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Allow public read access for menu display
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Products are publicly readable" ON public.products FOR SELECT USING (true);

-- Seed with sample products
INSERT INTO public.products (name, brand, category, subcategory, strain_type, thc_percentage, cbd_percentage, price, weight, description, in_stock, stock_quantity, featured) VALUES
('OG Kush', 'Heirloom Farms', 'Flower', 'Indoor', 'Indica', 24.5, 0.1, 45.00, '3.5g', 'Classic OG with earthy pine aroma and powerful body effects.', true, 50, true),
('Blue Dream', 'Heirloom Farms', 'Flower', 'Indoor', 'Hybrid', 22.0, 0.3, 40.00, '3.5g', 'Sweet berry aroma with balanced full-body relaxation and gentle cerebral invigoration.', true, 35, true),
('Sour Diesel', 'Pro Gro', 'Flower', 'Outdoor', 'Sativa', 26.0, 0.1, 50.00, '3.5g', 'Energizing sativa with a pungent diesel aroma. Fast-acting and dreamy.', true, 20, true),
('Wedding Cake', 'Heirloom Farms', 'Flower', 'Indoor', 'Hybrid', 28.0, 0.2, 55.00, '3.5g', 'Rich and tangy with earthy pepper undertones. Relaxing body high.', true, 15, true),
('Gelato', 'Pro Gro', 'Flower', 'Indoor', 'Hybrid', 25.0, 0.1, 48.00, '3.5g', 'Sweet sherbet flavor with a balanced and mellow high.', true, 40, false),
('Purple Punch', 'Heirloom Farms', 'Flower', 'Outdoor', 'Indica', 23.0, 0.2, 42.00, '3.5g', 'Grape candy aroma. Sedating and perfect for after dinner.', true, 25, false),
('Golden Cartridge', 'Vapin Ape', 'Vapes', '510 Cart', 'Hybrid', 89.0, 0.5, 55.00, '1g', 'Premium live resin cartridge with full-spectrum terpene profile.', true, 60, true),
('Blue Razz Cart', 'Breeze', 'Vapes', 'Disposable', 'Sativa', 85.0, 0.3, 35.00, '0.5g', 'Sweet blue raspberry flavor in a convenient disposable.', true, 100, false),
('Live Resin Pod', 'Vapin Ape', 'Vapes', 'Pod', 'Indica', 92.0, 0.2, 60.00, '1g', 'Solventless live resin pod for maximum flavor and potency.', true, 30, false),
('Green Apple Gummies', 'Detroit Edibles', 'Edibles', 'Gummies', 'Sativa', 10.0, 0.0, 25.00, '100mg', 'Crisp green apple flavor. 10 pieces, 10mg each.', true, 80, true),
('Chocolate Bar', 'Detroit Edibles', 'Edibles', 'Chocolate', 'Hybrid', 10.0, 5.0, 30.00, '100mg', 'Rich dark chocolate infused bar. 10 squares, 10mg each.', true, 45, false),
('Watermelon Chews', 'Cali Blaze', 'Edibles', 'Gummies', 'Indica', 10.0, 0.0, 22.00, '100mg', 'Juicy watermelon flavor soft chews. Perfect for relaxation.', true, 55, false),
('King Size Pre-Roll', 'Heirloom Farms', 'Pre-Rolls', 'Single', 'Indica', 28.0, 0.1, 15.00, '1.5g', 'King-size pre-roll packed with premium indoor flower.', true, 120, true),
('Infused Pre-Roll', 'Pro Gro', 'Pre-Rolls', 'Infused', 'Hybrid', 35.0, 0.2, 25.00, '1g', 'Diamond-dusted infused pre-roll for maximum potency.', true, 40, false),
('5-Pack Minis', 'Heirloom Farms', 'Pre-Rolls', 'Multi-Pack', 'Sativa', 22.0, 0.1, 30.00, '3.5g', 'Five mini pre-rolls perfect for sharing or micro-dosing.', true, 35, false),
('Live Badder', 'Dragonfly', 'Concentrates', 'Badder', 'Hybrid', 78.0, 0.3, 45.00, '1g', 'Creamy live badder with full terpene spectrum.', true, 25, false),
('Shatter', 'Dragonfly', 'Concentrates', 'Shatter', 'Sativa', 82.0, 0.1, 40.00, '1g', 'Glass-like shatter with clean snap and potent effects.', true, 30, false),
('Live Rosin', 'Dragonfly', 'Concentrates', 'Rosin', 'Indica', 75.0, 0.5, 65.00, '1g', 'Solventless live rosin pressed from fresh frozen flower.', true, 15, true),
('Pain Relief Cream', 'Cali Blaze', 'Topicals', 'Cream', null, 0.0, 50.0, 35.00, '2oz', 'Fast-acting topical cream for localized pain relief.', true, 20, false),
('CBD Tincture', 'Heirloom Farms', 'Tinctures', 'Sublingual', 'CBD', 0.0, 30.0, 45.00, '30ml', 'Full-spectrum CBD tincture. 1000mg CBD per bottle.', true, 25, false);
