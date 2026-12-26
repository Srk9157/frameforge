
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { backend } from "@/lib/backend";
import type { Database } from "@/db.types";

type Enquiry = Database["public"]["Tables"]["enquiries"]["Row"];
type EnquiryUpdate = Database["public"]["Tables"]["enquiries"]["Update"];

const STATUSES = [
  "new",
  "contacted",
  "in_progress",
  "completed",
  "archived",
] as const;

type EnquiryStatus = (typeof STATUSES)[number];

function statusLabel(status: string | null) {
  switch (status) {
    case "contacted":
      return "Contacted";
    case "in_progress":
      return "In Progress";
    case "completed":
      return "Completed";
    case "archived":
      return "Archived";
    default:
      return "New";
  }
}

function formatDate(value: string | null) {
  if (!value) return "Date unavailable";

  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function EnquiriesManager() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await backend()
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setEnquiries([]);
    } else {
      const records = (data ?? []) as Enquiry[];
      setEnquiries(records);

      setSelected((current) => {
        if (!current) return null;
        return records.find((item) => item.id === current.id) ?? null;
      });
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    void loadEnquiries();
  }, [loadEnquiries]);

  const counts = useMemo(() => {
    return {
      total: enquiries.length,
      new: enquiries.filter((item) => !item.status || item.status === "new").length,
      progress: enquiries.filter(
        (item) => item.status === "in_progress"
      ).length,
      completed: enquiries.filter(
        (item) => item.status === "completed"
      ).length,
    };
  }, [enquiries]);

  const filteredEnquiries = useMemo(() => {
    const query = search.trim().toLowerCase();

    return enquiries.filter((item) => {
      const matchesSearch =
        !query ||
        [
          item.customer_name,
          item.email,
          item.company,
          item.message,
          item.service_required,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));

      const currentStatus = item.status || "new";
      const matchesFilter = filter === "all" || currentStatus === filter;

      return matchesSearch && matchesFilter;
    });
  }, [enquiries, search, filter]);

  async function updateStatus(id: Enquiry["id"], status: EnquiryStatus) {
    setSaving(true);
    setError("");
    setNotice("");

    const changes: EnquiryUpdate = { status };

    const { error: updateError } = await backend()
      .from("enquiries")
      .update(changes)
      .eq("id", id);

    if (updateError) {
      setError(updateError.message);
    } else {
      setNotice("Enquiry status updated.");
      await loadEnquiries();
    }

    setSaving(false);
  }

  async function deleteEnquiry() {
    if (!selected) return;

    const confirmed = window.confirm(
      `Delete the enquiry from ${selected.customer_name}? This cannot be undone.`
    );

    if (!confirmed) return;

    setDeleting(true);
    setError("");
    setNotice("");

    const { error: deleteError } = await backend()
      .from("enquiries")
      .delete()
      .eq("id", selected.id);

    if (deleteError) {
      setError(deleteError.message);
    } else {
      setSelected(null);
      setNotice("Enquiry deleted.");
      await loadEnquiries();
    }

    setDeleting(false);
  }

  return (
    <main className="ff-enquiries-page">
      <header className="ff-enquiries-header">
        <div>
          <p className="ff-enquiries-eyebrow">FRAMEFORGE / STUDIO</p>
          <h1>Enquiries<span>.</span></h1>
          <p className="ff-enquiries-subtitle">
            Your inbox for conversations, opportunities and new projects.
          </p>
        </div>

        <button
          type="button"
          className="ff-enquiries-refresh"
          onClick={() => void loadEnquiries()}
          disabled={loading}
        >
          ↻ {loading ? "Refreshing..." : "Refresh"}
        </button>
      </header>

      {error && <div className="ff-enquiries-alert error">{error}</div>}
      {notice && <div className="ff-enquiries-alert success">{notice}</div>}

      <section className="ff-enquiries-stats">
        <article className="ff-enquiry-stat">
          <span>Total enquiries</span>
          <strong>{counts.total}</strong>
        </article>

        <article className="ff-enquiry-stat">
          <span>New enquiries</span>
          <strong>{counts.new}</strong>
        </article>

        <article className="ff-enquiry-stat">
          <span>In progress</span>
          <strong>{counts.progress}</strong>
        </article>

        <article className="ff-enquiry-stat">
          <span>Completed</span>
          <strong>{counts.completed}</strong>
        </article>
      </section>

      <section className="ff-enquiries-workspace">
        <div className="ff-enquiries-list-panel">
          <div className="ff-enquiries-toolbar">
            <input
              type="search"
              placeholder="Search enquiries..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search enquiries"
            />

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter enquiries by status"
            >
              <option value="all">All enquiries</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div className="ff-enquiries-list-heading">
            <span>INBOX</span>
            <span>{filteredEnquiries.length} RESULTS</span>
          </div>

          {loading ? (
            <div className="ff-enquiries-empty">Loading enquiries...</div>
          ) : filteredEnquiries.length === 0 ? (
            <div className="ff-enquiries-empty">
              <span className="ff-enquiries-empty-icon">✳</span>
              <strong>No enquiries found</strong>
              <p>
                {enquiries.length === 0
                  ? "New client enquiries will appear here."
                  : "Try changing your search or status filter."}
              </p>
            </div>
          ) : (
            <div className="ff-enquiries-list">
              {filteredEnquiries.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`ff-enquiry-item ${
                    selected?.id === item.id ? "selected" : ""
                  }`}
                  onClick={() => {
                    setSelected(item);
                    setNotice("");
                  }}
                >
                  <div className="ff-enquiry-item-top">
                    <strong>{item.customer_name}</strong>
                    <span className={`ff-enquiry-status ${item.status || "new"}`}>
                      {statusLabel(item.status)}
                    </span>
                  </div>

                  <span className="ff-enquiry-email">{item.email}</span>

                  <p>
                    {item.message.length > 105
                      ? `${item.message.slice(0, 105)}...`
                      : item.message}
                  </p>

                  <div className="ff-enquiry-item-bottom">
                    <span>{item.service_required || "General enquiry"}</span>
                    <time>{formatDate(item.created_at)}</time>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <aside className="ff-enquiry-detail-panel">
          {!selected ? (
            <div className="ff-enquiry-detail-empty">
              <span>↖</span>
              <strong>Select an enquiry</strong>
              <p>Choose a message from your inbox to view its details.</p>
            </div>
          ) : (
            <div className="ff-enquiry-detail">
              <div className="ff-enquiry-detail-top">
                <div>
                  <p className="ff-enquiries-eyebrow">ENQUIRY DETAILS</p>
                  <h2>{selected.customer_name}</h2>
                  <span>{formatDate(selected.created_at)}</span>
                </div>

                <span className={`ff-enquiry-status ${selected.status || "new"}`}>
                  {statusLabel(selected.status)}
                </span>
              </div>

              <div className="ff-enquiry-detail-section">
                <h3>CONTACT INFORMATION</h3>

                <div className="ff-enquiry-info-row">
                  <span>Email</span>
                  <a href={`mailto:${selected.email}`}>{selected.email}</a>
                </div>

                {selected.phone && (
                  <div className="ff-enquiry-info-row">
                    <span>Phone</span>
                    <a href={`tel:${selected.phone}`}>{selected.phone}</a>
                  </div>
                )}

                {selected.company && (
                  <div className="ff-enquiry-info-row">
                    <span>Company</span>
                    <strong>{selected.company}</strong>
                  </div>
                )}
              </div>

              <div className="ff-enquiry-detail-section">
                <h3>PROJECT INFORMATION</h3>

                <div className="ff-enquiry-info-row">
                  <span>Service</span>
                  <strong>{selected.service_required || "Not specified"}</strong>
                </div>

                <div className="ff-enquiry-info-row">
                  <span>Budget</span>
                  <strong>{selected.project_budget || "Not specified"}</strong>
                </div>
              </div>

              <div className="ff-enquiry-detail-section">
                <h3>MESSAGE</h3>
                <div className="ff-enquiry-message">{selected.message}</div>
              </div>

              <div className="ff-enquiry-detail-section">
                <h3>UPDATE STATUS</h3>

                <select
                  value={selected.status || "new"}
                  onChange={(event) =>
                    void updateStatus(
                      selected.id,
                      event.target.value as EnquiryStatus
                    )
                  }
                  disabled={saving}
                  aria-label="Update enquiry status"
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {statusLabel(status)}
                    </option>
                  ))}
                </select>

                {saving && <p className="ff-enquiry-saving">Saving status...</p>}
              </div>

              <div className="ff-enquiry-detail-actions">
                <a
                  className="ff-enquiry-reply"
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(
                    "Regarding your FRAMEFORGE enquiry"
                  )}`}
                >
                  Reply by email ↗
                </a>

                <button
                  type="button"
                  className="ff-enquiry-delete"
                  onClick={() => void deleteEnquiry()}
                  disabled={deleting}
                >
                  {deleting ? "Deleting..." : "Delete enquiry"}
                </button>
              </div>
            </div>
          )}
        </aside>
      </section>
    </main>
  );
}
