
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { backend } from "@/lib/backend";
import type { Database } from "@/db.types";

type Service = Database["public"]["Tables"]["services"]["Row"];
type ServiceInsert = Database["public"]["Tables"]["services"]["Insert"];
type ServiceUpdate = Database["public"]["Tables"]["services"]["Update"];

type Draft = {
  title: string;
  slug: string;
  description: string;
  icon: string;
  display_order: string;
  published: boolean;
};

type StatusFilter = "all" | "published" | "drafts";
type SortOption = "order" | "alphabetical" | "newest";

function emptyDraft(): Draft {
  return {
    title: "",
    slug: "",
    description: "",
    icon: "✦",
    display_order: "0",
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

export default function ServicesManager() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft());

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("order");

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error: queryError } = await backend()
        .from("services")
        .select("*")
        .order("display_order", { ascending: true });

      if (queryError) {
        console.error("Services loading error:", queryError);
        setError("Unable to load services.");
        return;
      }

      setServices(data ?? []);
    } catch (err) {
      console.error("Services connection error:", err);
      setError("Unable to connect to the database.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadServices();
  }, [loadServices]);

  const filteredServices = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = services.filter((service) => {
      const matchesSearch =
        !query ||
        service.title.toLowerCase().includes(query) ||
        service.slug.toLowerCase().includes(query) ||
        (service.description ?? "").toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" && service.published) ||
        (statusFilter === "drafts" && !service.published);

      return matchesSearch && matchesStatus;
    });

    return result.sort((a, b) => {
      if (sortBy === "alphabetical") {
        return a.title.localeCompare(b.title);
      }

      if (sortBy === "newest") {
        return new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime();
      }

      return a.display_order - b.display_order;
    });
  }, [services, search, statusFilter, sortBy]);

  const counts = useMemo(() => ({
    all: services.length,
    published: services.filter((service) => service.published).length,
    drafts: services.filter((service) => !service.published).length,
  }), [services]);

  function updateDraft<K extends keyof Draft>(field: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function startNew() {
    setEditingId(null);
    setDraft(emptyDraft());
    setError("");
    setNotice("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startEditing(service: Service) {
    setEditingId(service.id);

    setDraft({
      title: service.title,
      slug: service.slug,
      description: service.description ?? "",
      icon: service.icon ?? "✦",
      display_order: String(service.display_order),
      published: service.published,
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

    if (!title || !slug) {
      setError("Please enter a service title and slug.");
      return;
    }

    const order = Number.parseInt(draft.display_order, 10);

    const commonFields = {
      title,
      slug,
      description: draft.description.trim() || null,
      icon: draft.icon.trim() || null,
      display_order: Number.isNaN(order) ? 0 : order,
      published: draft.published,
    };

    setSaving(true);

    try {
      if (editingId !== null) {
        const updateData: ServiceUpdate = commonFields;

        const { error: updateError } = await backend()
          .from("services")
          .update(updateData)
          .eq("id", editingId);

        if (updateError) {
          console.error("Service update error:", updateError);
          setError("Unable to update service. Check whether its slug is already used.");
          return;
        }

        setNotice("Service updated successfully.");
      } else {
        const insertData: ServiceInsert = commonFields;

        const { error: insertError } = await backend()
          .from("services")
          .insert(insertData);

        if (insertError) {
          console.error("Service creation error:", insertError);
          setError("Unable to create service. Check whether its slug is already used.");
          return;
        }

        setNotice("New service created successfully.");
      }

      closeForm();
      await loadServices();
    } catch (err) {
      console.error("Service save error:", err);
      setError("Something went wrong while saving the service.");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublished(service: Service) {
    setError("");
    setNotice("");

    const updateData: ServiceUpdate = {
      published: !service.published,
    };

    try {
      const { error: updateError } = await backend()
        .from("services")
        .update(updateData)
        .eq("id", service.id);

      if (updateError) {
        console.error("Service status error:", updateError);
        setError("Unable to change service visibility.");
        return;
      }

      setNotice("Service visibility updated.");
      await loadServices();
    } catch (err) {
      console.error("Service status error:", err);
      setError("Unable to update service.");
    }
  }

  async function deleteService(service: Service) {
    const confirmed = window.confirm(
      `Permanently delete "${service.title}"? This cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    try {
      const { error: deleteError } = await backend()
        .from("services")
        .delete()
        .eq("id", service.id);

      if (deleteError) {
        console.error("Service deletion error:", deleteError);
        setError("Unable to delete service.");
        return;
      }

      setNotice("Service deleted successfully.");
      await loadServices();
    } catch (err) {
      console.error("Service deletion error:", err);
      setError("Something went wrong while deleting the service.");
    }
  }

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
    setSortBy("order");
  }

  return (
    <main className="studio-main">
      <header className="studio-topbar">
        <div>
          <span className="studio-topbar-label">FRAMEFORGE / STUDIO</span>
          <h1>Services<span>.</span></h1>
        </div>

        <a className="projects-back-link" href="/studio">
          ← OVERVIEW
        </a>
      </header>

      <section className="projects-manager-intro">
        <p className="studio-eyebrow">02 / SERVICE MANAGEMENT</p>
        <h2>
          WHAT WE
          <br />
          <em>BRING TO LIFE.</em>
        </h2>
        <p>
          Define and manage the creative capabilities that FRAMEFORGE
          brings to every collaboration.
        </p>
      </section>

      <section className="ff-projects-section">
        <div className="ff-projects-heading">
          <div>
            <span>YOUR DATABASE</span>
            <h2>Service library</h2>
            <p>
              Showing {filteredServices.length} of {services.length} services
            </p>
          </div>

          <button
            type="button"
            className="ff-primary-button"
            onClick={startNew}
          >
            + NEW SERVICE
          </button>
        </div>

        {notice && <p className="ff-notice" role="status">{notice}</p>}
        {error && <p className="ff-error" role="alert">{error}</p>}

        {showForm && (
          <form className="ff-project-form" onSubmit={handleSubmit}>
            <div className="ff-form-heading">
              <div>
                <span>SERVICE EDITOR</span>
                <h2>{editingId !== null ? "Edit service" : "Create a new service"}</h2>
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
                SERVICE TITLE *
                <input
                  value={draft.title}
                  onChange={(event) => {
                    const value = event.target.value;
                    updateDraft("title", value);
                    if (editingId === null) {
                      updateDraft("slug", makeSlug(value));
                    }
                  }}
                  placeholder="e.g. Film Production"
                  required
                />
              </label>

              <label>
                SERVICE SLUG *
                <input
                  value={draft.slug}
                  onChange={(event) =>
                    updateDraft("slug", makeSlug(event.target.value))
                  }
                  placeholder="film-production"
                  required
                />
              </label>

              <label>
                ICON / SYMBOL
                <input
                  value={draft.icon}
                  onChange={(event) => updateDraft("icon", event.target.value)}
                  placeholder="✦"
                  maxLength={12}
                />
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
                SERVICE DESCRIPTION
                <textarea
                  value={draft.description}
                  onChange={(event) =>
                    updateDraft("description", event.target.value)
                  }
                  placeholder="Describe what this service includes..."
                  rows={5}
                />
              </label>
            </div>

            <div className="ff-form-options">
              <label className="ff-checkbox">
                <input
                  type="checkbox"
                  checked={draft.published}
                  onChange={(event) =>
                    updateDraft("published", event.target.checked)
                  }
                />
                <span>
                  <strong>Publish service</strong>
                  <small>Make this service visible to website visitors.</small>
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
                    : "CREATE SERVICE ↗"}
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
              placeholder="Search services..."
              aria-label="Search services"
            />
            {search && (
              <button type="button" onClick={() => setSearch("")}>
                ×
              </button>
            )}
          </div>

          <div className="ff-filter-row">
            <div className="ff-status-filters">
              {(
                [
                  ["all", "All"],
                  ["published", "Published"],
                  ["drafts", "Drafts"],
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
                  <span>{counts[value]}</span>
                </button>
              ))}
            </div>

            <div className="ff-select-filters">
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
                  <option value="alphabetical">A – Z</option>
                </select>
              </label>
            </div>
          </div>

          {(search || statusFilter !== "all" || sortBy !== "order") && (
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
          <p className="ff-loading">LOADING SERVICES...</p>
        ) : services.length === 0 ? (
          <div className="ff-empty-state">
            <span>NO SERVICES YET / 00</span>
            <h3>Define what you bring to life.</h3>
            <p>Start building your creative services catalogue.</p>
            <button
              type="button"
              className="ff-primary-button"
              onClick={startNew}
            >
              CREATE YOUR FIRST SERVICE ↗
            </button>
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="ff-empty-state">
            <span>NO MATCHES / 00</span>
            <h3>Nothing in this frame.</h3>
            <p>Try another search or clear your filters.</p>
            <button
              type="button"
              className="ff-secondary-button"
              onClick={clearFilters}
            >
              CLEAR FILTERS
            </button>
          </div>
        ) : (
          <div className="ff-service-list">
            {filteredServices.map((service) => (
              <article className="ff-service-card" key={service.id}>
                <div className="ff-service-symbol">
                  {service.icon || "✦"}
                </div>

                <div className="ff-service-details">
                  <div className="ff-project-title-row">
                    <div>
                      <span>SERVICE / {String(service.display_order).padStart(2, "0")}</span>
                      <h3>{service.title}</h3>
                      <small>/{service.slug}</small>
                    </div>

                    <span
                      className={
                        service.published
                          ? "ff-status ff-published"
                          : "ff-status ff-draft"
                      }
                    >
                      {service.published ? "PUBLISHED" : "DRAFT"}
                    </span>
                  </div>

                  <p>{service.description || "No description added yet."}</p>

                  <div className="ff-project-actions">
                    <button type="button" onClick={() => startEditing(service)}>
                      EDIT
                    </button>

                    <button
                      type="button"
                      onClick={() => void togglePublished(service)}
                    >
                      {service.published ? "UNPUBLISH" : "PUBLISH"}
                    </button>

                    <button
                      type="button"
                      className="ff-delete-button"
                      onClick={() => void deleteService(service)}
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
