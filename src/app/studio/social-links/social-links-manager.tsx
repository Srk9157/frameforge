
"use client";

import { useEffect, useState } from "react";
import { backend } from "@/lib/backend";
import type { Database } from "@/db.types";

type SocialLink = Database["public"]["Tables"]["social_links"]["Row"];
type SocialLinkInsert = Database["public"]["Tables"]["social_links"]["Insert"];

const emptyForm = {
  platform: "",
  url: "",
  icon_url: "",
  published: false,
  display_order: 0,
};

export default function SocialLinksManager() {
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function loadLinks() {
    setLoading(true);

    try {
      const { data, error } = await backend()
        .from("social_links")
        .select("*")
        .order("display_order", { ascending: true });

      if (error) throw error;

      setLinks(data ?? []);
    } catch (error) {
      console.error("FRAMEFORGE social links loading failed:", error);
      setMessage("Unable to load social links. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLinks();
  }, []);

  function updateField(
    field: keyof typeof emptyForm,
    value: string | boolean
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function startEdit(link: SocialLink) {
    setEditingId(link.id);
    setForm({
      platform: link.platform,
      url: link.url,
      icon_url: link.icon_url ?? "",
      published: link.published,
      display_order: link.display_order,
    });
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    const payload: SocialLinkInsert = {
      platform: form.platform.trim(),
      url: form.url.trim(),
      icon_url: form.icon_url.trim() || null,
      published: form.published,
      display_order: Number(form.display_order),
    };

    try {
      if (editingId !== null) {
        const { error } = await backend()
          .from("social_links")
          .update(payload)
          .eq("id", editingId);

        if (error) throw error;

        setMessage("Social link updated successfully.");
      } else {
        const { error } = await backend()
          .from("social_links")
          .insert(payload);

        if (error) throw error;

        setMessage("Social link added successfully.");
      }

      setEditingId(null);
      setForm(emptyForm);
      await loadLinks();
    } catch (error) {
      console.error("FRAMEFORGE social link save failed:", error);
      setMessage("Unable to save this social link. Please check the details and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublished(link: SocialLink) {
    const { error } = await backend()
      .from("social_links")
      .update({ published: !link.published })
      .eq("id", link.id);

    if (error) {
      console.error("FRAMEFORGE social link update failed:", error);
      setMessage("Unable to update publishing status.");
      return;
    }

    await loadLinks();
  }

  async function deleteLink(link: SocialLink) {
    const confirmed = window.confirm(
      `Are you sure you want to delete the ${link.platform} link?`
    );

    if (!confirmed) return;

    const { error } = await backend()
      .from("social_links")
      .delete()
      .eq("id", link.id);

    if (error) {
      console.error("FRAMEFORGE social link deletion failed:", error);
      setMessage("Unable to delete this social link.");
      return;
    }

    if (editingId === link.id) cancelEdit();

    setMessage("Social link deleted.");
    await loadLinks();
  }

  return (
    <main className="ff-manager">
      <header className="ff-manager-header">
        <div>
          <span className="ff-eyebrow">STUDIO / SOCIAL PRESENCE</span>
          <h1>Social Links<span>.</span></h1>
          <p>Manage the platforms that connect FRAMEFORGE to the world.</p>
        </div>

        <div className="ff-manager-count">
          <strong>{links.length.toString().padStart(2, "0")}</strong>
          <span>TOTAL LINKS</span>
        </div>
      </header>

      <section className="ff-manager-panel">
        <div className="ff-manager-panel-heading">
          <div>
            <span className="ff-eyebrow">
              {editingId !== null ? "UPDATE PLATFORM" : "NEW PLATFORM"}
            </span>
            <h2>{editingId !== null ? "Edit social link" : "Add a social link"}</h2>
          </div>
        </div>

        <form className="ff-manager-form" onSubmit={handleSubmit}>
          <label>
            PLATFORM NAME
            <input
              value={form.platform}
              onChange={(event) => updateField("platform", event.target.value)}
              placeholder="Instagram, YouTube, LinkedIn..."
              maxLength={80}
              required
            />
          </label>

          <label>
            PROFILE URL
            <input
              type="url"
              value={form.url}
              onChange={(event) => updateField("url", event.target.value)}
              placeholder="https://www.instagram.com/yourprofile"
              required
            />
          </label>

          <label>
            CUSTOM ICON IMAGE URL
            <input
              type="url"
              value={form.icon_url}
              onChange={(event) => updateField("icon_url", event.target.value)}
              placeholder="https://example.com/icon.png"
            />
            <small>Optional. Leave empty to use the platform name as its label.</small>
          </label>

          <label>
            DISPLAY ORDER
            <input
              type="number"
              min="0"
              value={form.display_order}
              onChange={(event) =>
                updateField("display_order", event.target.value)
              }
            />
          </label>

          <label className="ff-manager-checkbox">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(event) =>
                updateField("published", event.target.checked)
              }
            />
            Publish this link on the public website
          </label>

          <div className="ff-manager-actions">
            <button type="submit" disabled={saving}>
              {saving
                ? "SAVING..."
                : editingId !== null
                  ? "UPDATE LINK ↗"
                  : "ADD SOCIAL LINK ↗"}
            </button>

            {editingId !== null && (
              <button type="button" className="ff-manager-secondary" onClick={cancelEdit}>
                CANCEL
              </button>
            )}
          </div>
        </form>

        {message && (
          <p className="ff-manager-message" role="status">
            {message}
          </p>
        )}
      </section>

      <section className="ff-manager-panel">
        <div className="ff-manager-panel-heading">
          <div>
            <span className="ff-eyebrow">YOUR PLATFORMS</span>
            <h2>Connected social links</h2>
          </div>
        </div>

        {loading ? (
          <p className="ff-manager-empty">LOADING SOCIAL LINKS...</p>
        ) : links.length === 0 ? (
          <p className="ff-manager-empty">
            NO SOCIAL LINKS YET. ADD YOUR FIRST PLATFORM ABOVE.
          </p>
        ) : (
          <div className="ff-social-manager-list">
            {links.map((link) => (
              <article className="ff-social-manager-card" key={link.id}>
                <div className="ff-social-manager-icon">
                  {link.icon_url ? (
                    <img src={link.icon_url} alt="" />
                  ) : (
                    <span>{link.platform.slice(0, 1).toUpperCase()}</span>
                  )}
                </div>

                <div className="ff-social-manager-details">
                  <h3>{link.platform}</h3>
                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                    {link.url}
                  </a>
                  <span>
                    ORDER: {link.display_order}
                    {" / "}
                    {link.published ? "PUBLISHED" : "DRAFT"}
                  </span>
                </div>

                <div className="ff-social-manager-actions">
                  <button type="button" onClick={() => togglePublished(link)}>
                    {link.published ? "UNPUBLISH" : "PUBLISH"}
                  </button>
                  <button type="button" onClick={() => startEdit(link)}>
                    EDIT
                  </button>
                  <button
                    type="button"
                    className="ff-social-delete"
                    onClick={() => deleteLink(link)}
                  >
                    DELETE
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
