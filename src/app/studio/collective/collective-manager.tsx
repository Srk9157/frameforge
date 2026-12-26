
"use client";

import { useEffect, useState } from "react";
import { backend } from "@/lib/backend";
import type { Database } from "@/db.types";

type TeamMember =
  Database["public"]["Tables"]["team_members"]["Row"];

type TeamInsert =
  Database["public"]["Tables"]["team_members"]["Insert"];

type SocialLinks = {
  instagram?: string;
  linkedin?: string;
  website?: string;
};

const emptyForm = {
  name: "",
  role: "",
  bio: "",
  image_url: "",
  instagram: "",
  linkedin: "",
  website: "",
  display_order: "0",
  published: true,
};

export default function CollectiveManager() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function loadMembers() {
    try {
      const { data, error } = await backend()
        .from("team_members")
        .select("*")
        .order("display_order", { ascending: true });

      if (error) throw error;

      setMembers(data ?? []);
    } catch (error) {
      console.error("Collective loading failed:", error);
      setMessage("Could not load team members.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadMembers();
  }, []);

  function updateField(
    key: keyof typeof emptyForm,
    value: string | boolean
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setMessage("");
  }

  function editMember(member: TeamMember) {
    const socials =
      (member.social_links ?? {}) as SocialLinks;

    setForm({
      name: member.name,
      role: member.role,
      bio: member.bio ?? "",
      image_url: member.image_url ?? "",
      instagram: socials.instagram ?? "",
      linkedin: socials.linkedin ?? "",
      website: socials.website ?? "",
      display_order: String(member.display_order),
      published: member.published,
    });

    setEditingId(member.id);
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function uploadImage(file: File) {
    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image.");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setMessage("Image must be smaller than 8 MB.");
      return;
    }

    setUploading(true);
    setMessage("");

    try {
      const signatureResponse = await fetch(
        "/api/studio/cloudinary-signature",
        { method: "POST" }
      );

      const signatureText = await signatureResponse.text();
      let signatureData;

      try {
        signatureData = JSON.parse(signatureText);
      } catch {
        throw new Error("Could not authorize image upload.");
      }

      if (!signatureResponse.ok) {
        throw new Error(
          signatureData.error ?? "Upload authorization failed."
        );
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", signatureData.apiKey);
      formData.append("timestamp", String(signatureData.timestamp));
      formData.append("upload_preset", signatureData.uploadPreset);
      formData.append("signature", signatureData.signature);

      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const uploadText = await uploadResponse.text();
      let uploadData;

      try {
        uploadData = JSON.parse(uploadText);
      } catch {
        throw new Error("Cloudinary returned an invalid response.");
      }

      if (!uploadResponse.ok) {
        throw new Error(
          uploadData.error?.message ?? "Image upload failed."
        );
      }

      updateField("image_url", uploadData.secure_url);
      setMessage("Photo uploaded. Save the profile to keep it.");
    } catch (error) {
      console.error("Collective photo upload failed:", error);
      setMessage(
        error instanceof Error
          ? error.message
          : "Image upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  async function saveMember() {
    if (!form.name.trim() || !form.role.trim()) {
      setMessage("Name and role are required.");
      return;
    }

    setSaving(true);
    setMessage("");

    const socialLinks: SocialLinks = {};

    if (form.instagram.trim()) {
      socialLinks.instagram = form.instagram.trim();
    }

    if (form.linkedin.trim()) {
      socialLinks.linkedin = form.linkedin.trim();
    }

    if (form.website.trim()) {
      socialLinks.website = form.website.trim();
    }

    const payload = {
      name: form.name.trim(),
      role: form.role.trim(),
      bio: form.bio.trim() || null,
      image_url: form.image_url.trim() || null,
      social_links: socialLinks,
      display_order: Number(form.display_order) || 0,
      published: form.published,
    } as TeamInsert;

    try {
      if (editingId !== null) {
        const { error } = await backend()
          .from("team_members")
          .update(payload)
          .eq("id", editingId);

        if (error) throw error;

        setMessage("Team member updated successfully.");
      } else {
        const { error } = await backend()
          .from("team_members")
          .insert(payload);

        if (error) throw error;

        setMessage("Team member added successfully.");
      }

      setForm(emptyForm);
      setEditingId(null);
      await loadMembers();
    } catch (error) {
      console.error("Collective save failed:", error);
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not save team member."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteMember(id: number) {
    if (!window.confirm("Delete this team member permanently?")) {
      return;
    }

    try {
      const { error } = await backend()
        .from("team_members")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setMembers((current) =>
        current.filter((member) => member.id !== id)
      );

      if (editingId === id) resetForm();

      setMessage("Team member deleted.");
    } catch (error) {
      console.error("Collective deletion failed:", error);
      setMessage("Could not delete this team member.");
    }
  }

  return (
    <main className="studio-main collective-manager">
      <div className="studio-page-heading">
        <div>
          <p className="studio-eyebrow">
            SITE MANAGEMENT / COLLECTIVE
          </p>
          <h1>Collective Manager</h1>
          <p>
            Manage the people behind FRAMEFORGE.
          </p>
        </div>
      </div>

      <section className="studio-panel">
        <div className="collective-form-heading">
          <div>
            <h2>
              {editingId !== null
                ? "Edit team member"
                : "Add a team member"}
            </h2>
            <p>
              Add profile details and control public visibility.
            </p>
          </div>

          {editingId !== null && (
            <button
              type="button"
              className="collective-secondary-button"
              onClick={resetForm}
            >
              Cancel editing
            </button>
          )}
        </div>

        <div className="collective-form-grid">
          <div>
            <label>Full name *</label>
            <input
              value={form.name}
              onChange={(e) =>
                updateField("name", e.target.value)
              }
              placeholder="e.g. Alex Morgan"
            />
          </div>

          <div>
            <label>Creative role *</label>
            <input
              value={form.role}
              onChange={(e) =>
                updateField("role", e.target.value)
              }
              placeholder="e.g. Film Director"
            />
          </div>
        </div>

        <label>Biography</label>
        <textarea
          rows={4}
          value={form.bio}
          onChange={(e) =>
            updateField("bio", e.target.value)
          }
          placeholder="Write a short introduction..."
        />

        <label>Profile photograph</label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          disabled={uploading}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void uploadImage(file);
            e.currentTarget.value = "";
          }}
        />

        {uploading && <p>Uploading photograph...</p>}

        <label>Or paste an image URL</label>
        <input
          type="url"
          value={form.image_url}
          onChange={(e) =>
            updateField("image_url", e.target.value)
          }
          placeholder="https://example.com/photo.jpg"
        />

        {form.image_url && (
          <div className="collective-photo-preview">
            <img src={form.image_url} alt="Profile preview" />
          </div>
        )}

        <div className="collective-social-fields">
          <h3>Social profiles</h3>

          <label>Instagram URL</label>
          <input
            type="url"
            value={form.instagram}
            onChange={(e) =>
              updateField("instagram", e.target.value)
            }
            placeholder="https://instagram.com/username"
          />

          <label>LinkedIn URL</label>
          <input
            type="url"
            value={form.linkedin}
            onChange={(e) =>
              updateField("linkedin", e.target.value)
            }
            placeholder="https://linkedin.com/in/username"
          />

          <label>Portfolio / Website URL</label>
          <input
            type="url"
            value={form.website}
            onChange={(e) =>
              updateField("website", e.target.value)
            }
            placeholder="https://yourportfolio.com"
          />
        </div>

        <div className="collective-form-grid">
          <div>
            <label>Display order</label>
            <input
              type="number"
              value={form.display_order}
              onChange={(e) =>
                updateField("display_order", e.target.value)
              }
            />
          </div>

          <div className="collective-publish-control">
            <label>Publication status</label>
            <label className="collective-checkbox">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) =>
                  updateField("published", e.target.checked)
                }
              />
              Publish this profile publicly
            </label>
          </div>
        </div>

        <div className="collective-form-actions">
          <button
            type="button"
            onClick={saveMember}
            disabled={saving || uploading}
          >
            {saving
              ? "Saving..."
              : editingId !== null
                ? "Update member"
                : "Add team member"}
          </button>
        </div>

        {message && (
          <p className="homepage-editor-message" role="status">
            {message}
          </p>
        )}
      </section>

      <section className="studio-panel">
        <div className="collective-list-heading">
          <div>
            <h2>Team members</h2>
            <p>
              {members.length} profile(s) in your collective.
            </p>
          </div>
        </div>

        {loading ? (
          <p>Loading team members...</p>
        ) : members.length === 0 ? (
          <p className="placeholder-note">
            NO TEAM MEMBERS ADDED YET.
          </p>
        ) : (
          <div className="collective-member-list">
            {members.map((member) => (
              <article
                className="collective-member-row"
                key={member.id}
              >
                <div className="collective-member-identity">
                  {member.image_url ? (
                    <img
                      src={member.image_url}
                      alt={member.name}
                    />
                  ) : (
                    <div className="collective-member-placeholder">
                      FF
                    </div>
                  )}

                  <div>
                    <h3>{member.name}</h3>
                    <p>{member.role}</p>
                    <span>
                      {member.published ? "Published" : "Hidden"}
                      {" · Order "}
                      {member.display_order}
                    </span>
                  </div>
                </div>

                <div className="collective-member-actions">
                  <button
                    type="button"
                    onClick={() => editMember(member)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="collective-delete-button"
                    onClick={() => void deleteMember(member.id)}
                  >
                    Delete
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
