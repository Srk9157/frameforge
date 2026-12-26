
-- ==========================================
-- FRAMEFORGE: Studio administrator policies
-- ==========================================

-- SERVICES
GRANT SELECT, INSERT, UPDATE, DELETE
ON public.services TO authenticated;

DROP POLICY IF EXISTS "services_admin_all"
ON public.services;

CREATE POLICY "services_admin_all"
ON public.services
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.studio_admins
    WHERE studio_admins.user_id = (SELECT auth.uid())::text
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.studio_admins
    WHERE studio_admins.user_id = (SELECT auth.uid())::text
  )
);

-- SOCIAL LINKS
GRANT SELECT, INSERT, UPDATE, DELETE
ON public.social_links TO authenticated;

DROP POLICY IF EXISTS "social_links_admin_all"
ON public.social_links;

CREATE POLICY "social_links_admin_all"
ON public.social_links
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.studio_admins
    WHERE studio_admins.user_id = (SELECT auth.uid())::text
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.studio_admins
    WHERE studio_admins.user_id = (SELECT auth.uid())::text
  )
);

-- HOMEPAGE CONTENT
GRANT SELECT, INSERT, UPDATE, DELETE
ON public.site_content TO authenticated;

DROP POLICY IF EXISTS "site_content_admin_all"
ON public.site_content;

CREATE POLICY "site_content_admin_all"
ON public.site_content
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.studio_admins
    WHERE studio_admins.user_id = (SELECT auth.uid())::text
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.studio_admins
    WHERE studio_admins.user_id = (SELECT auth.uid())::text
  )
);

-- ENQUIRIES
GRANT SELECT, UPDATE, DELETE
ON public.enquiries TO authenticated;

DROP POLICY IF EXISTS "enquiries_admin_all"
ON public.enquiries;

CREATE POLICY "enquiries_admin_all"
ON public.enquiries
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.studio_admins
    WHERE studio_admins.user_id = (SELECT auth.uid())::text
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.studio_admins
    WHERE studio_admins.user_id = (SELECT auth.uid())::text
  )
);

-- Restrict public enquiry submissions to the intended form fields.
REVOKE INSERT ON public.enquiries FROM anon, authenticated;

GRANT INSERT (
  customer_name,
  email,
  phone,
  company,
  service_required,
  project_budget,
  message
)
ON public.enquiries TO anon, authenticated;

-- Ensure public visitors cannot read or modify enquiries.
DROP POLICY IF EXISTS "enquiries_public_insert"
ON public.enquiries;

CREATE POLICY "enquiries_public_insert"
ON public.enquiries
FOR INSERT TO anon, authenticated
WITH CHECK (TRUE);

-- Keep identity sequence access for inserted enquiry IDs.
GRANT USAGE, SELECT
ON ALL SEQUENCES IN SCHEMA public
TO anon, authenticated;
