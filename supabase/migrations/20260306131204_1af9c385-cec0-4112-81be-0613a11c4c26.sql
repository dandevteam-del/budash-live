
-- Tighten anon leads policy to require email
DROP POLICY IF EXISTS "Anon can insert leads" ON public.leads;
CREATE POLICY "Anon can insert leads" ON public.leads FOR INSERT TO anon WITH CHECK (email IS NOT NULL);

-- Tighten authenticated leads policy
DROP POLICY IF EXISTS "Users can insert leads" ON public.leads;
CREATE POLICY "Users can insert leads" ON public.leads FOR INSERT TO authenticated WITH CHECK (email IS NOT NULL);
