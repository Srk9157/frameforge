
-- FRAMEFORGE: Projects administrator permissions

-- Remove existing policies first so this migration can be safely reapplied.
DROP POLICY IF EXISTS "projects_admin_read_all" ON public.projects;
DROP POLICY IF EXISTS "projects_admin_insert" ON public.projects;
DROP POLICY IF EXISTS "projects_admin_update" ON public.projects;
DROP POLICY IF EXISTS "projects_admin_delete" ON public.projects;

-- Allow authenticated users to perform these operations.
-- Row-level security below restricts writes to Studio administrators.
GRANT INSERT, UPDATE, DELETE
ON public.projects
TO authenticated;

GRANT USAGE, SELECT
ON ALL SEQUENCES IN SCHEMA public
TO authenticated;

-- Studio administrators can read all projects.
CREATE POLICY "projects_admin_read_all"
ON public.projects
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.studio_admins
    WHERE studio_admins.user_id = (SELECT auth.uid())::text
  )
);

-- Studio administrators can create projects.
CREATE POLICY "projects_admin_insert"
ON public.projects
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.studio_admins
    WHERE studio_admins.user_id = (SELECT auth.uid())::text
  )
);

-- Studio administrators can update projects.
CREATE POLICY "projects_admin_update"
ON public.projects
FOR UPDATE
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

-- Studio administrators can delete projects.
CREATE POLICY "projects_admin_delete"
ON public.projects
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.studio_admins
    WHERE studio_admins.user_id = (SELECT auth.uid())::text
  )
);
