
"use client";

import { useEffect, useState } from "react";
import { backend } from "@/lib/backend";
import type { Database } from "@/db.types";

type SiteContent =
  Database["public"]["Tables"]["site_content"]["Row"];

type HeroSettings = {
  toplineLeft: string;
  toplineRight: string;
  headlineLine2: string;
  headlineEmphasis: string;
  leftCaption: string;
  rightCaptionTop: string;
  rightCaptionBottom: string;
  frameIndex: string;
  imagePosition: string;
};

const defaults: HeroSettings = {
  toplineLeft: "INDEPENDENT CREATIVE COLLECTIVE",
  toplineRight: "BASED IN INDIA · WORKING EVERYWHERE",
  headlineLine2: "IDEAS",
  headlineEmphasis: "MOVE.",
  leftCaption: "A DIFFERENT POINT\nOF VIEW.",
  rightCaptionTop: "VOL. 001",
  rightCaptionBottom: "THE BEGINNING",
  frameIndex: "FRAME / 001",
  imagePosition: "center",
};

export default function HomepageManager() {
  const [record, setRecord] = useState<SiteContent | null>(null);
  const [heading, setHeading] = useState("WE MAKE");
  const [eyebrow, setEyebrow] = useState("IDEAS FORGED INTO STORIES.");
  const [description, setDescription] = useState(
    "A collective of creators, filmmakers, editors and storytellers building work that makes people stop, feel and remember."
  );
  const [imageUrl, setImageUrl] = useState("");
  const [settings, setSettings] = useState<HeroSettings>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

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
          const item = data[0];
          const savedSettings =
            item.settings &&
            typeof item.settings === "object" &&
            !Array.isArray(item.settings)
              ? item.settings
              : {};

          setRecord(item);
          setHeading(item.heading ?? "WE MAKE");
          setEyebrow(
            item.subheading ?? "IDEAS FORGED INTO STORIES."
          );
          setDescription(item.body ?? "");
          setImageUrl(item.image_url ?? "");
          setSettings({
            ...defaults,
            ...savedSettings,
          });
        }
      } catch (error) {
        console.error("Homepage loading failed:", error);
        setMessage("Could not load homepage settings.");
      } finally {
        setLoading(false);
      }
    }

    loadHomepage();
  }, []);

  function updateSetting(
    key: keyof HeroSettings,
    value: string
  ) {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function uploadImage(file: File) {
    if (!file.type.startsWith("image/")) {
      setMessage("Please select an image file.");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setMessage("Please select an image smaller than 8 MB.");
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
  throw new Error(
    `Signature endpoint returned HTML or invalid JSON. Status: ${signatureResponse.status}. Response: ${signatureText.slice(0, 200)}`
  );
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
  throw new Error(
    `Cloudinary returned HTML or invalid JSON. Status: ${uploadResponse.status}. Response: ${uploadText.slice(0, 200)}`
  );
}

      if (!uploadResponse.ok) {
        throw new Error(
          uploadData.error?.message ?? "Image upload failed."
        );
      }

      setImageUrl(uploadData.secure_url);
      setMessage("Image uploaded successfully. Save your changes to publish it.");
    } catch (error) {
      console.error("Image upload failed:", error);
      setMessage(
        error instanceof Error
          ? error.message
          : "Image upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  async function saveHomepage() {
    setSaving(true);
    setMessage("");

    try {
      const content = {
        section_key: "homepage_hero",
        heading,
        subheading: eyebrow,
        body: description,
        image_url: imageUrl.trim() || null,
        settings,
        updated_at: new Date().toISOString(),
      };

      if (record) {
        const { data, error } = await backend()
          .from("site_content")
          .update(content)
          .eq("id", record.id)
          .select("*");

        if (error) throw error;
        if (!data || data.length === 0) {
          throw new Error("No homepage record was updated.");
        }

        setRecord(data[0]);
      } else {
        const { data, error } = await backend()
          .from("site_content")
          .insert(content)
          .select("*");

        if (error) throw error;
        if (!data || data.length === 0) {
          throw new Error("Homepage settings were not saved.");
        }

        setRecord(data[0]);
      }

      setMessage("Homepage settings saved successfully.");
    } catch (error) {
      console.error("Homepage save failed:", error);
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not save homepage settings."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <main className="studio-main">Loading homepage editor...</main>;
  }

  return (
    <main className="studio-main homepage-editor">
      <div className="studio-page-heading">
        <div>
          <p className="studio-eyebrow">SITE MANAGEMENT / HOMEPAGE</p>
          <h1>Homepage Editor</h1>
          <p>Edit your public homepage headline, artwork and captions.</p>
        </div>
      </div>

      <section className="studio-panel">
        <h2>Hero text</h2>

        <label>Topline — left</label>
        <input
          value={settings.toplineLeft}
          onChange={(e) =>
            updateSetting("toplineLeft", e.target.value)
          }
        />

        <label>Topline — right</label>
        <input
          value={settings.toplineRight}
          onChange={(e) =>
            updateSetting("toplineRight", e.target.value)
          }
        />

        <label>Eyebrow text</label>
        <input
          value={eyebrow}
          onChange={(e) => setEyebrow(e.target.value)}
        />

        <label>Main headline — first line</label>
        <input
          value={heading}
          onChange={(e) => setHeading(e.target.value)}
        />

        <label>Main headline — second line</label>
        <input
          value={settings.headlineLine2}
          onChange={(e) =>
            updateSetting("headlineLine2", e.target.value)
          }
        />

        <label>Highlighted headline word</label>
        <input
          value={settings.headlineEmphasis}
          onChange={(e) =>
            updateSetting("headlineEmphasis", e.target.value)
          }
        />

        <label>Supporting description</label>
        <textarea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </section>

      <section className="studio-panel">
        <h2>Hero artwork</h2>
        <p>Upload an image from your computer or use an existing image URL.</p>

        <label>Upload image</label>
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

        {uploading && <p>Uploading image...</p>}

        <label>Or paste an image URL</label>
        <input
          type="url"
          placeholder="https://example.com/your-image.jpg"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />

        {imageUrl && (
          <div className="homepage-image-preview">
            <img src={imageUrl} alt="Homepage artwork preview" />
          </div>
        )}

        <label>Image position</label>
        <select
          value={settings.imagePosition}
          onChange={(e) =>
            updateSetting("imagePosition", e.target.value)
          }
        >
          <option value="center">Center</option>
          <option value="top">Top</option>
          <option value="bottom">Bottom</option>
          <option value="left">Left</option>
          <option value="right">Right</option>
        </select>
      </section>

      <section className="studio-panel">
        <h2>Artwork captions</h2>

        <label>Left caption</label>
        <textarea
          rows={3}
          value={settings.leftCaption}
          onChange={(e) =>
            updateSetting("leftCaption", e.target.value)
          }
        />

        <label>Right caption — top</label>
        <input
          value={settings.rightCaptionTop}
          onChange={(e) =>
            updateSetting("rightCaptionTop", e.target.value)
          }
        />

        <label>Right caption — bottom</label>
        <input
          value={settings.rightCaptionBottom}
          onChange={(e) =>
            updateSetting("rightCaptionBottom", e.target.value)
          }
        />

        <label>Bottom frame label</label>
        <input
          value={settings.frameIndex}
          onChange={(e) =>
            updateSetting("frameIndex", e.target.value)
          }
        />
      </section>

      <div className="homepage-editor-actions">
        <button
          type="button"
          onClick={saveHomepage}
          disabled={saving || uploading}
        >
          {saving ? "Saving..." : "Save Homepage"}
        </button>
      </div>

      {message && (
        <p className="homepage-editor-message" role="status">
          {message}
        </p>
      )}
    </main>
  );
}
