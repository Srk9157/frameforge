
-- Restrict public access to the homepage hero content.
-- Studio administrators retain access to all site_content rows
-- through the existing site_content_admin_all policy.

DROP POLICY IF EXISTS site_content_public_read
ON public.site_content;

CREATE POLICY site_content_public_read
ON public.site_content
FOR SELECT
TO anon, authenticated
USING (section_key = 'homepage_hero');
