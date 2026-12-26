
"use client";

import { optimizedImageUrl } from "@/lib/optimized-image";
import { useEffect, useState } from "react";
import { backend } from "@/lib/backend";
import type { Database } from "@/db.types";

type Project = Database["public"]["Tables"]["projects"]["Row"];
type Service = Database["public"]["Tables"]["services"]["Row"];

function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <div
      className={`ff-skeleton ${className}`}
      aria-hidden="true"
    />
  );
}

function ProjectGridSkeleton() {
  return (
    <div className="project-grid" aria-label="Loading projects" aria-busy="true">
      {Array.from({ length: 3 }).map((_, index) => (
        <article className="project-card" key={index}>
          <div className="project-visual">
            <SkeletonBlock className="ff-skeleton-media" />
          </div>
          <div className="project-meta">
            <SkeletonBlock className="ff-skeleton-line ff-skeleton-short" />
            <SkeletonBlock className="ff-skeleton-line ff-skeleton-medium" />
          </div>
        </article>
      ))}
    </div>
  );
}

function ServicesSkeleton() {
  return (
    <div className="service-list" aria-label="Loading services" aria-busy="true">
      {Array.from({ length: 4 }).map((_, index) => (
        <div className="service-row" key={index}>
          <SkeletonBlock className="ff-skeleton-line ff-skeleton-number" />
          <SkeletonBlock className="ff-skeleton-line ff-skeleton-title" />
          <SkeletonBlock className="ff-skeleton-line ff-skeleton-description" />
          <SkeletonBlock className="ff-skeleton-line ff-skeleton-arrow" />
        </div>
      ))}
    </div>
  );
}

function CollectiveSkeleton() {
  return (
    <div className="public-collective" aria-label="Loading collective" aria-busy="true">
      <div className="public-collective-grid">
        {Array.from({ length: 3 }).map((_, index) => (
          <article className="public-member-card" key={index}>
            <div className="public-member-photo">
              <SkeletonBlock className="ff-skeleton-media" />
            </div>
            <div className="public-member-info">
              <SkeletonBlock className="ff-skeleton-line ff-skeleton-name" />
              <SkeletonBlock className="ff-skeleton-line ff-skeleton-role" />
              <SkeletonBlock className="ff-skeleton-line ff-skeleton-bio" />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}


export function PublicProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProjects() {
      try {
        const { data, error } = await backend()
          .from("projects")
          .select("*")
          .eq("published", true)
          .order("display_order", { ascending: true });

        if (error) throw error;
        setProjects(data ?? []);
      } catch (error) {
        console.error("FRAMEFORGE projects loading failed:", error);
      } finally {
        setLoading(false);
      }
    }

    loadProjects();
  }, []);

  return (
    <div className="project-grid">
      {loading ? (
  <ProjectGridSkeleton />
      ) : projects.length === 0 ? (
        <p className="placeholder-note">
          NEW WORK IS CURRENTLY BEING FORGED. CHECK BACK SOON.
        </p>
      ) : (
        projects.map((project, index) => (
          <article
            className={`project-card project-${["one", "two", "three"][index % 3]}`}
            key={project.id}
          >
            <div
              className="project-visual"
              style={
                project.thumbnail_url
                  ? {
                      backgroundImage: `url("${optimizedImageUrl(project.thumbnail_url, 1200)}")`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }
                  : undefined
              }
            >
              <span className="project-code">
                FF—{String(index + 1).padStart(3, "0")}
              </span>

              {!project.thumbnail_url && (
                <span className="visual-mark">
                  F<span>/</span>F
                </span>
              )}

              {project.project_url && (
                <a
                  className="project-open"
                  href={project.project_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${project.title}`}
                >
                  ↗
                </a>
              )}
            </div>

            <div className="project-meta">
              <span>{project.category}</span>
              <span>{project.title}</span>
            </div>
          </article>
        ))
      )}
    </div>
  );
}

export function PublicServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadServices() {
      try {
        const { data, error } = await backend()
          .from("services")
          .select("*")
          .eq("published", true)
          .order("display_order", { ascending: true });

        if (error) throw error;
        setServices(data ?? []);
      } catch (error) {
        console.error("FRAMEFORGE services loading failed:", error);
      } finally {
        setLoading(false);
      }
    }

    loadServices();
  }, []);

  return (
    <div className="service-list">
      {loading ? (
  <ServicesSkeleton />
      ) : services.length === 0 ? (
        <p className="placeholder-note">
          OUR SERVICES ARE BEING UPDATED. CHECK BACK SOON.
        </p>
      ) : (
        services.map((service, index) => (
          <div className="service-row" key={service.id}>
            <span className="service-number">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3>{service.title}</h3>
            <p>{service.description || "More details coming soon."}</p>
            <span className="service-arrow">↗</span>
          </div>
        ))
      )}
    </div>
  );
}

export function PublicSocialLinks() {
  const [links, setLinks] = useState<
    Database["public"]["Tables"]["social_links"]["Row"][]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSocialLinks() {
      try {
        const { data, error } = await backend()
          .from("social_links")
          .select("*")
          .eq("published", true)
          .order("display_order", { ascending: true });

        if (error) throw error;
        setLinks(data ?? []);
      } catch (error) {
        console.error("FRAMEFORGE social links loading failed:", error);
      } finally {
        setLoading(false);
      }
    }

    loadSocialLinks();
  }, []);

  if (loading || links.length === 0) return null;

  return (
    <div className="ff-public-socials">
      {links.map((link) => (
        <a
          key={link.id}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={link.platform}
          title={link.platform}
        >
          {link.icon_url ? (
            <img
              src={optimizedImageUrl(link.icon_url, 128)}
              alt=""
              loading="lazy"
              decoding="async"
            />
          ) : (
            <span>{link.platform}</span>
          )}
        </a>
      ))}
    </div>
  );
}

type HomepageSettings = {
  toplineLeft?: string;
  toplineRight?: string;
  headlineLine2?: string;
  headlineEmphasis?: string;
  leftCaption?: string;
  rightCaptionTop?: string;
  rightCaptionBottom?: string;
  frameIndex?: string;
  imagePosition?: string;
};

export function PublicHero() {
  const [content, setContent] = useState<
    Database["public"]["Tables"]["site_content"]["Row"] | null
  >(null);

  useEffect(() => {
    async function loadHomepage() {
      try {
        const { data, error } = await backend()
          .from("site_content")
          .select("*")
          .eq("section_key", "homepage_hero")
          .limit(1);

        if (error) throw error;
        if (data && data.length > 0) {
          setContent(data[0]);
        }
      } catch (error) {
        console.error("FRAMEFORGE homepage loading failed:", error);
      }
    }

    loadHomepage();
  }, []);

  const settings = {
    ...(content?.settings &&
    typeof content.settings === "object" &&
    !Array.isArray(content.settings)
      ? content.settings
      : {}),
  } as HomepageSettings;

  const headline = content?.heading || "WE MAKE";
  const headlineLine2 = settings.headlineLine2 || "IDEAS";
  const headlineEmphasis = settings.headlineEmphasis || "MOVE.";
  const eyebrow = content?.subheading || "IDEAS FORGED INTO STORIES.";
  const description =
    content?.body ||
    "A collective of creators, filmmakers, editors and storytellers building work that makes people stop, feel and remember.";

  const imageUrl = content?.image_url?.trim() || "";

  return (
    <section className="hero">
      <div className="hero-topline">
        <span>
          {settings.toplineLeft || "INDEPENDENT CREATIVE COLLECTIVE"}
        </span>
        <span>
          {settings.toplineRight || "BASED IN INDIA · WORKING EVERYWHERE"}
        </span>
      </div>

      <div className="hero-title-wrap">
        <p className="eyebrow">
          <span className="orange-dot" /> {eyebrow}
        </p>

        <h1>
          {headline}
          <br />
          {headlineLine2}{" "}
          <span className="outline-word">{headlineEmphasis}</span>
        </h1>

        <div className="hero-bottom">
          <p className="hero-copy">{description}</p>

          <a className="round-link" href="#work" aria-label="Explore our work">
            ↓
          </a>
        </div>
      </div>

      <div
        className={`hero-art${imageUrl ? " hero-art-has-image" : ""}`}
        aria-label="FRAMEFORGE hero artwork"
      >
        {imageUrl && (
          <img
            className="hero-art-image"
            src={optimizedImageUrl(imageUrl, 1800)}
            alt="FRAMEFORGE cinematic hero artwork"
            fetchPriority="high"
            decoding="async"
            style={{
              objectPosition: settings.imagePosition || "center",
            }}
          />
        )}

        {!imageUrl && (
          <>
            <div className="art-grid" />
            <div className="art-orbit orbit-a" />
            <div className="art-orbit orbit-b" />
            <div className="art-core">
              <span>FF</span>
            </div>
          </>
        )}

        <div
          className="art-caption art-caption-left"
          style={{ whiteSpace: "pre-line" }}
        >
          {settings.leftCaption || "A DIFFERENT POINT\nOF VIEW."}
        </div>

        <div className="art-caption art-caption-right">
          {settings.rightCaptionTop || "VOL. 001"}
          <br />
          {settings.rightCaptionBottom || "THE BEGINNING"}
        </div>

        <div className="art-index">
          {settings.frameIndex || "FRAME / 001"}
        </div>
      </div>

      <div className="hero-foot">
        <span>SCROLL TO EXPLORE</span>
        <span>01 — 06</span>
      </div>
    </section>
  );
}

type TeamMember = Database["public"]["Tables"]["team_members"]["Row"];

type TeamSocialLinks = {
  instagram?: string;
  linkedin?: string;
  website?: string;
};

export function PublicCollective() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMembers() {
      try {
        const { data, error } = await backend()
          .from("team_members")
          .select("*")
          .eq("published", true)
          .order("display_order", { ascending: true });

        if (error) throw error;
        setMembers(data ?? []);
      } catch (error) {
        console.error("FRAMEFORGE collective loading failed:", error);
      } finally {
        setLoading(false);
      }
    }

    void loadMembers();
  }, []);

 if (loading) {
  return <CollectiveSkeleton />;
}

  if (members.length === 0) {
    return (
      <div className="public-collective">
        <p className="placeholder-note">
          OUR COLLECTIVE IS TAKING SHAPE. CHECK BACK SOON.
        </p>
      </div>
    );
  }

  return (
    <div className="public-collective">
      <div className="public-collective-grid">
        {members.map((member, index) => {
          const socials =
            (member.social_links ?? {}) as TeamSocialLinks;

          return (
            <article className="public-member-card" key={member.id}>
              <div className="public-member-photo">
                {member.image_url ? (
                  <img
                    src={optimizedImageUrl(member.image_url, 700)}
                    alt={member.name}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="public-member-placeholder">
                    FF<span>/{String(index + 1).padStart(2, "0")}</span>
                  </div>
                )}

                <span className="public-member-number">
                  FF / {String(index + 1).padStart(3, "0")}
                </span>
              </div>

              <div className="public-member-info">
                <div>
                  <h3>{member.name}</h3>
                  <p className="public-member-role">{member.role}</p>
                </div>

                {member.bio && (
                  <p className="public-member-bio">{member.bio}</p>
                )}

                <div className="public-member-socials">
                  {socials.instagram && (
                    <a
                      href={socials.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      INSTAGRAM ↗
                    </a>
                  )}

                  {socials.linkedin && (
                    <a
                      href={socials.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      LINKEDIN ↗
                    </a>
                  )}

                  {socials.website && (
                    <a
                      href={socials.website}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      PORTFOLIO ↗
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
