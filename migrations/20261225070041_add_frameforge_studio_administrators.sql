-- FRAMEFORGE Studio administrator registry
CREATE TABLE IF NOT EXISTS public.studio_admins (
    user_id TEXT PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.studio_admins ENABLE ROW LEVEL SECURITY;

-- Signed-in users may check only their own administrator status.
GRANT SELECT ON public.studio_admins TO authenticated;

CREATE POLICY "studio_admins_can_read_own_membership"
ON public.studio_admins
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));