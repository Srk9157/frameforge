DROP POLICY IF EXISTS "studio_admins_can_read_own_membership"
ON public.studio_admins;

CREATE POLICY "studio_admins_can_read_own_membership"
ON public.studio_admins
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid())::text);