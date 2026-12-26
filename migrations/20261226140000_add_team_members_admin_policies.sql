
-- FRAMEFORGE: Collective administrator permissions

-- Allow authenticated users to perform database operations.
GRANT SELECT, INSERT, UPDATE, DELETE
ON public.team_members
TO authenticated;

GRANT USAGE, SELECT
ON ALL SEQUENCES IN SCHEMA public
TO authenticated;

-- Remove the policy if it already exists.
DROP POLICY IF EXISTS "team_members_admin_all"
ON public.team_members;

-- Only Studio administrators can manage team members.
CREATE POLICY "team_members_admin_all"
ON public.team_members
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.studio_admins
    WHERE studio_admins.user_id = (SELECT auth.uid())::text
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.studio_admins
    WHERE studio_admins.user_id = (SELECT auth.uid())::text
  )
);
