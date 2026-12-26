
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { backend } from "@/lib/backend";
import type { Database } from "@/db.types";

type Project = Database["public"]["Tables"]["projects"]["Row"];
type ProjectInsert = Database["public"]["Tables"]["projects"]["Insert"];
type ProjectUpdate = Database["public"]["Tables"]["projects"]["Update"];

type ProjectDraft = {
  title: string;
  slug: string;
  category: string;
  description: string;
  thumbnail_url: string;
  video_url: string;
  project_url: string;
  display_order: string;
  featured: boolean;
  published: boolean;
};

type StatusFilter = "all" | "published" | "drafts" | "featured";
type SortOption = "order" | "newest" | "oldest" | "alphabetical";

function emptyDraft(): ProjectDraft {
  return {
    title: "",
    slug: "",
    category: "Film",
    description: "",
    thumbnail_url: "",
    video_url: "",
    project_url: "",
    display_order: "0",
    featured: false,
    published: false,
  };
}

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function ProjectThumbnail({ project }: { project: Project }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [project.thumbnail_url]);

  if (!project.thumbnail_url || failed) {
    return (
      <div className="ff-thumbnail-fallback">
        <span className="ff-thumbnail-mark">F.</span>
        <span>FRAMEFORGE / PROJECT {project.id}</span>
        <small>{project.category.toUpperCase()}</small>
      </div>
    );
  }

  return (
    <img
      className="ff-thumbnail-img"
      src={project.thumbnail_url}
      alt={`${project.title} project thumbnail`}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export default function ProjectsManager() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<ProjectDraft>(emptyDraft());

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("order");

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error: queryError } = await backend()
        .from("projects")
        .select("*")
        .order("display_order", { ascending: true });

      if (queryError) {
        console.error("Projects loading error:", queryError);
        setError("Unable to load projects. Please try again.");
        return;
      }

      setProjects(data ?? []);
    } catch (err) {
      console.error("Projects connection error:", err);
      setError("Unable to connect to the database.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const categories = useMemo(() => {
    return Array.from(new Set(projects.map((project) => project.category)))
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = projects.filter((project) => {
      const matchesSearch =
        !query ||
        project.title.toLowerCase().includes(query) ||
        project.slug.toLowerCase().includes(query) ||
        (project.description ?? "").toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" && project.published) ||
        (statusFilter === "drafts" && !project.published) ||
        (statusFilter === "featured" && project.featured);

      const matchesCategory =
        categoryFilter === "all" || project.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });

    return result.sort((a, b) => {
      if (sortBy === "newest") {
        return (
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
        );
      }

      if (sortBy === "oldest") {
        return (
          new Date(a.created_at).getTime() -
          new Date(b.created_at).getTime()
        );
      }

      if (sortBy === "alphabetical") {
        return a.title.localeCompare(b.title);
      }

      return a.display_order - b.display_order;
    });
  }, [projects, search, statusFilter, categoryFilter, sortBy]);

  const statusCounts = useMemo(
    () => ({
      all: projects.length,
      published: projects.filter((project) => project.published).length,
      drafts: projects.filter((project) => !project.published).length,
      featured: projects.filter((project) => project.featured).length,
    }),
    [projects]
  );

  function updateDraft<K extends keyof ProjectDraft>(
    field: K,
    value: ProjectDraft[K]
  ) {
    setDraft((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function startNewProject() {
    setEditingId(null);
    setDraft(emptyDraft());
    setError("");
    setNotice("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startEditing(project: Project) {
    setEditingId(project.id);

    setDraft({
      title: project.title,
      slug: project.slug,
      category: project.category,
      description: project.description ?? "",
      thumbnail_url: project.thumbnail_url ?? "",
      video_url: project.video_url ?? "",
      project_url: project.project_url ?? "",
      display_order: String(project.display_order),
      featured: project.featured,
      published: project.published,
    });

    setError("");
    setNotice("");
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setDraft(emptyDraft());
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    const title = draft.title.trim();
    const slug = makeSlug(draft.slug);

    if (!title || !slug || !draft.category.trim()) {
      setError("Please complete the project title, slug and category.");
      return;
    }

    const order = Number.parseInt(draft.display_order, 10);

    const commonFields = {
      title,
      slug,
      category: draft.category.trim(),
      description: draft.description.trim() || null,
      thumbnail_url: draft.thumbnail_url.trim() || null,
      video_url: draft.video_url.trim() || null,
      project_url: draft.project_url.trim() || null,
      display_order: Number.isNaN(order) ? 0 : order,
      featured: draft.featured,
      published: draft.published,
    };

    setSaving(true);

    try {
      if (editingId !== null) {
        const updateData: ProjectUpdate = {
          ...commonFields,
          updated_at: new Date().toISOString(),
        };

        const { error: updateError } = await backend()
          .from("projects")
          .update(updateData)
          .eq("id", editingId);

        if (updateError) {
          console.error("Project update error:", updateError);
          setError("Unable to update project. Check the details and try again.");
          return;
        }

        setNotice("Project updated successfully.");
      } else {
        const insertData: ProjectInsert = commonFields;

        const { error: insertError } = await backend()
          .from("projects")
          .insert(insertData);

        if (insertError) {
          console.error("Project creation error:", insertError);
          setError(
            "Unable to create project. Check whether its slug is already in use."
          );
          return;
        }

        setNotice("New project created successfully.");
      }

      closeForm();
      await loadProjects();
    } catch (err) {
      console.error("Project save error:", err);
      setError("Something went wrong while saving the project.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleProject(
    project: Project,
    field: "published" | "featured"
  ) {
    setError("");
    setNotice("");

    const updateData: ProjectUpdate = {
      [field]: !project[field],
      updated_at: new Date().toISOString(),
    };

    try {
      const { error: updateError } = await backend()
        .from("projects")
        .update(updateData)
        .eq("id", project.id);

      if (updateError) {
        console.error("Project status update error:", updateError);
        setError("Unable to update project status.");
        return;
      }

      setNotice(
        field === "published"
          ? "Project visibility updated."
          : "Featured status updated."
      );

      await loadProjects();
    } catch (err) {
      console.error("Project status error:", err);
      setError("Unable to update project.");
    }
  }

  async function deleteProject(project: Project) {
    const confirmed = window.confirm(
      `Delete "${project.title}" permanently? This cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    try {
      const { error: deleteError } = await backend()
        .from("projects")
        .delete()
        .eq("id", project.id);

      if (deleteError) {
        console.error("Project deletion error:", deleteError);
        setError("Unable to delete project.");
        return;
      }

      setNotice("Project deleted successfully.");
      await loadProjects();
    } catch (err) {
      console.error("Project deletion error:", err);
      setError("Something went wrong while deleting the project.");
    }
  }

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setSortBy("order");
  }

  return (
    <main className="studio-main">
      <header className="studio-topbar">
        <div>
          <span className="studio-topbar-label">FRAMEFORGE / STUDIO</span>
          <h1>
            Projects<span>.</span>
          </h1>
        </div>

        <a className="projects-back-link" href="/studio">
          ← OVERVIEW
        </a>
      </header>

      <section className="projects-manager-intro">
        <p className="studio-eyebrow">01 / PORTFOLIO MANAGEMENT</p>
        <h2>
          THE WORK
          <br />
          <em>WE PUT INTO THE WORLD.</em>
        </h2>
        <p>
          Create, edit and curate the films, campaigns and creative
          projects that represent FRAMEFORGE.
        </p>
      </section>

      <section className="ff-projects-section">
        <div className="ff-projects-heading">
          <div>
            <span>YOUR DATABASE</span>
            <h2>Project library</h2>
            <p>
              Showing {filteredProjects.length} of {projects.length} projects
            </p>
          </div>

          <button
            type="button"
            className="ff-primary-button"
            onClick={startNewProject}
          >
            + NEW PROJECT
          </button>
        </div>

        {notice && (
          <p className="ff-notice" role="status">
            {notice}
          </p>
        )}

        {error && (
          <p className="ff-error" role="alert">
            {error}
          </p>
        )}

        {showForm && (
          <form className="ff-project-form" onSubmit={handleSubmit}>
            <div className="ff-form-heading">
              <div>
                <span>PROJECT EDITOR</span>
                <h2>
                  {editingId !== null ? "Edit project" : "Create a new project"}
                </h2>
              </div>

              <button
                type="button"
                className="ff-close-button"
                onClick={closeForm}
              >
                CLOSE ×
              </button>
            </div>

            <div className="ff-form-grid">
              <label>
                PROJECT TITLE *
                <input
                  value={draft.title}
                  onChange={(event) => {
                    const value = event.target.value;
                    updateDraft("title", value);

                    if (editingId === null) {
                      updateDraft("slug", makeSlug(value));
                    }
                  }}
                  placeholder="e.g. The Last Frame"
                  required
                />
              </label>

              <label>
                PROJECT SLUG *
                <input
                  value={draft.slug}
                  onChange={(event) =>
                    updateDraft("slug", makeSlug(event.target.value))
                  }
                  placeholder="the-last-frame"
                  required
                />
              </label>

              <label>
                CATEGORY *
                <select
                  value={draft.category}
                  onChange={(event) =>
                    updateDraft("category", event.target.value)
                  }
                  required
                >
                  <option value="Film">Film</option>
                  <option value="Photography">Photography</option>
                  <option value="Branding">Branding</option>
                  <option value="Advertising">Advertising</option>
                  <option value="Campaign">Campaign</option>
                  <option value="Design">Design</option>
                  <option value="Animation">Animation</option>
                  <option value="Other">Other</option>
                </select>
              </label>

              <label>
                DISPLAY ORDER
                <input
                  type="number"
                  value={draft.display_order}
                  onChange={(event) =>
                    updateDraft("display_order", event.target.value)
                  }
                  min="0"
                />
              </label>

              <label className="ff-full-width">
                PROJECT DESCRIPTION
                <textarea
                  value={draft.description}
                  onChange={(event) =>
                    updateDraft("description", event.target.value)
                  }
                  placeholder="Describe the idea, story and creative direction behind this project..."
                  rows={5}
                />
              </label>

              <label className="ff-full-width">
                THUMBNAIL IMAGE URL
                <input
                  type="url"
                  value={draft.thumbnail_url}
                  onChange={(event) =>
                    updateDraft("thumbnail_url", event.target.value)
                  }
                  placeholder="https://example.com/image.jpg"
                />
              </label>

              <label>
                VIDEO URL
                <input
                  type="url"
                  value={draft.video_url}
                  onChange={(event) =>
                    updateDraft("video_url", event.target.value)
                  }
                  placeholder="https://..."
                />
              </label>

              <label>
                EXTERNAL PROJECT URL
                <input
                  type="url"
                  value={draft.project_url}
                  onChange={(event) =>
                    updateDraft("project_url", event.target.value)
                  }
                  placeholder="https://..."
                />
              </label>
            </div>

            <div className="ff-form-options">
              <label className="ff-checkbox">
                <input
                  type="checkbox"
                  checked={draft.featured}
                  onChange={(event) =>
                    updateDraft("featured", event.target.checked)
                  }
                />
                <span>
                  <strong>Featured project</strong>
                  <small>Highlight this project on the website.</small>
                </span>
              </label>

              <label className="ff-checkbox">
                <input
                  type="checkbox"
                  checked={draft.published}
                  onChange={(event) =>
                    updateDraft("published", event.target.checked)
                  }
                />
                <span>
                  <strong>Publish project</strong>
                  <small>Make this project publicly visible.</small>
                </span>
              </label>
            </div>

            <div className="ff-form-actions">
              <button
                type="button"
                className="ff-secondary-button"
                onClick={closeForm}
                disabled={saving}
              >
                CANCEL
              </button>

              <button
                type="submit"
                className="ff-primary-button"
                disabled={saving}
              >
                {saving
                  ? "SAVING..."
                  : editingId !== null
                    ? "SAVE CHANGES ↗"
                    : "CREATE PROJECT ↗"}
              </button>
            </div>
          </form>
        )}

        <div className="ff-library-controls">
          <div className="ff-search-wrap">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title, slug or description..."
              aria-label="Search projects"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          <div className="ff-filter-row">
            <div className="ff-status-filters" aria-label="Project status filter">
              {(
                [
                  ["all", "All"],
                  ["published", "Published"],
                  ["drafts", "Drafts"],
                  ["featured", "Featured"],
                ] as [StatusFilter, string][]
              ).map(([value, label]) => (
                <button
                  type="button"
                  key={value}
                  className={
                    statusFilter === value
                      ? "ff-filter-tab active"
                      : "ff-filter-tab"
                  }
                  onClick={() => setStatusFilter(value)}
                  aria-pressed={statusFilter === value}
                >
                  {label}
                  <span>{statusCounts[value]}</span>
                </button>
              ))}
            </div>

            <div className="ff-select-filters">
              <label>
                <span>CATEGORY</span>
                <select
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                >
                  <option value="all">All categories</option>
                  {categories.map((category) => (
                    <option value={category} key={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>SORT BY</span>
                <select
                  value={sortBy}
                  onChange={(event) =>
                    setSortBy(event.target.value as SortOption)
                  }
                >
                  <option value="order">Display order</option>
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="alphabetical">A – Z</option>
                </select>
              </label>
            </div>
          </div>

          {(search || statusFilter !== "all" || categoryFilter !== "all" || sortBy !== "order") && (
            <button
              type="button"
              className="ff-clear-filters"
              onClick={clearFilters}
            >
              RESET SEARCH & FILTERS ×
            </button>
          )}
        </div>

        {loading ? (
          <p className="ff-loading">LOADING PROJECTS...</p>
        ) : projects.length === 0 ? (
          <div className="ff-empty-state">
            <span>NO PROJECTS YET / 00</span>
            <h3>The first frame is waiting.</h3>
            <p>
              Your creative work deserves a place here. Start by creating
              your first portfolio project.
            </p>
            <button
              type="button"
              className="ff-primary-button"
              onClick={startNewProject}
            >
              CREATE YOUR FIRST PROJECT ↗
            </button>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="ff-empty-state ff-no-results">
            <span>NO MATCHES / 00</span>
            <h3>Nothing in this frame.</h3>
            <p>
              Try another search term or clear your filters to see all projects.
            </p>
            <button
              type="button"
              className="ff-secondary-button"
              onClick={clearFilters}
            >
              CLEAR ALL FILTERS
            </button>
          </div>
        ) : (
          <div className="ff-project-list">
            {filteredProjects.map((project) => (
              <article className="ff-project-card" key={project.id}>
                <div className="ff-project-image">
                  <ProjectThumbnail project={project} />
                  {project.featured && (
                    <span className="ff-featured-ribbon">★ FEATURED</span>
                  )}
                </div>

                <div className="ff-project-details">
                  <div className="ff-project-title-row">
                    <div>
                      <span>{project.category}</span>
                      <h3>{project.title}</h3>
                      <small>/{project.slug}</small>
                    </div>

                    <span
                      className={
                        project.published
                          ? "ff-status ff-published"
                          : "ff-status ff-draft"
                      }
                    >
                      {project.published ? "PUBLISHED" : "DRAFT"}
                    </span>
                  </div>

                  <p>
                    {project.description || "No description added yet."}
                  </p>

                  <div className="ff-project-actions">
                    <button
                      type="button"
                      onClick={() => startEditing(project)}
                    >
                      EDIT
                    </button>

                    <button
                      type="button"
                      onClick={() => void toggleProject(project, "published")}
                    >
                      {project.published ? "UNPUBLISH" : "PUBLISH"}
                    </button>

                    <button
                      type="button"
                      onClick={() => void toggleProject(project, "featured")}
                    >
                      {project.featured ? "UNFEATURE" : "FEATURE"}
                    </button>

                    <button
                      type="button"
                      className="ff-delete-button"
                      onClick={() => void deleteProject(project)}
                    >
                      DELETE
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
