
-- ==========================================
-- FRAMEFORGE CONTENT DATABASE
-- Initial schema migration
-- ==========================================

CREATE TABLE public.projects (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    category TEXT NOT NULL,
    thumbnail_url TEXT,
    video_url TEXT,
    project_url TEXT,
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    published BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.services (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    icon TEXT,
    published BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.team_members (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    bio TEXT,
    image_url TEXT,
    social_links JSONB NOT NULL DEFAULT '{}',
    published BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.testimonials (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    client_name TEXT NOT NULL,
    client_role TEXT,
    company TEXT,
    feedback TEXT NOT NULL,
    image_url TEXT,
    published BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.enquiries (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    company TEXT,
    service_required TEXT,
    project_budget TEXT,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new'
        CHECK (status IN ('new', 'contacted', 'in_progress', 'completed', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.site_content (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    section_key TEXT NOT NULL UNIQUE,
    heading TEXT,
    subheading TEXT,
    body TEXT,
    image_url TEXT,
    settings JSONB NOT NULL DEFAULT '{}',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.social_links (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    platform TEXT NOT NULL,
    url TEXT NOT NULL,
    icon_url TEXT,
    published BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INTEGER NOT NULL DEFAULT 0
);

-- ==========================================
-- PUBLIC ACCESS POLICIES
-- ==========================================

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;

-- Public visitors can read published content.

CREATE POLICY projects_public_read
ON public.projects FOR SELECT TO anon, authenticated
USING (published = TRUE);

CREATE POLICY services_public_read
ON public.services FOR SELECT TO anon, authenticated
USING (published = TRUE);

CREATE POLICY team_public_read
ON public.team_members FOR SELECT TO anon, authenticated
USING (published = TRUE);

CREATE POLICY testimonials_public_read
ON public.testimonials FOR SELECT TO anon, authenticated
USING (published = TRUE);

CREATE POLICY site_content_public_read
ON public.site_content FOR SELECT TO anon, authenticated
USING (TRUE);

CREATE POLICY social_links_public_read
ON public.social_links FOR SELECT TO anon, authenticated
USING (published = TRUE);

-- Public visitors can submit enquiries.
-- They cannot read, modify or delete enquiries.

CREATE POLICY enquiries_public_insert
ON public.enquiries FOR INSERT TO anon, authenticated
WITH CHECK (TRUE);

-- Grant only the permissions needed by public visitors.

GRANT SELECT ON public.projects TO anon, authenticated;
GRANT SELECT ON public.services TO anon, authenticated;
GRANT SELECT ON public.team_members TO anon, authenticated;
GRANT SELECT ON public.testimonials TO anon, authenticated;
GRANT SELECT ON public.site_content TO anon, authenticated;
GRANT SELECT ON public.social_links TO anon, authenticated;
GRANT INSERT ON public.enquiries TO anon, authenticated;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public
TO anon, authenticated;
