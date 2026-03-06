
-- Merchants can manage products for their dispensary
CREATE POLICY "Merchants can manage own products"
ON public.products
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM merchant_accounts ma
    WHERE ma.dispensary_id = products.dispensary_id
    AND ma.owner_user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM merchant_accounts ma
    WHERE ma.dispensary_id = products.dispensary_id
    AND ma.owner_user_id = auth.uid()
  )
);

-- Merchants can update their own dispensary listing
CREATE POLICY "Merchants can update own dispensary"
ON public.dispensaries
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM merchant_accounts ma
    WHERE ma.dispensary_id = dispensaries.id
    AND ma.owner_user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM merchant_accounts ma
    WHERE ma.dispensary_id = dispensaries.id
    AND ma.owner_user_id = auth.uid()
  )
);

-- Merchants can view leads for their dispensary
CREATE POLICY "Merchants can view own leads"
ON public.leads
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM merchant_accounts ma
    WHERE ma.dispensary_id = leads.dispensary_id
    AND ma.owner_user_id = auth.uid()
  )
);
