
"use client";

import { backend } from "@/lib/backend";
import { useCallback, useEffect, useState } from "react";

type Administrator = {
  id: string;
  name: string;
  email: string;
  createdAt: string | null;
  isCurrentUser: boolean;
  isOwner: boolean;
};

export default function AdministratorsManager() {
  const [administrators, setAdministrators] = useState<Administrator[]>([]);
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadAdministrators = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/studio/administrators?search=${encodeURIComponent(search)}`,
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load administrators.");
      }

      setAdministrators(data.administrators || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAdministrators();
    }, 250);

    return () => window.clearTimeout(timer);
  }, [loadAdministrators]);

  async function inviteAdministrator(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/studio/administrators", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to create administrator.");
      }

      const invitation = await backend().auth.requestPasswordReset({
        email: data.administrator.email,
        redirectTo: `${window.location.origin}/studio/set-password`,
      });

      setName("");
      setEmail("");

      if (invitation.error) {
        setMessage(
          `Studio access was created for ${data.administrator.email}, but the password setup email could not be requested: ${invitation.error.message}`
        );
      } else {
        setMessage(
          `Administrator created. A password setup email was requested for ${data.administrator.email}. Ask them to check their inbox and spam folder.`
        );
      }

      await loadAdministrators();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function revokeAdministrator(admin: Administrator) {
    const confirmed = window.confirm(
      `Revoke Studio access for ${admin.name || admin.email}? They will no longer be able to access the Studio.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/studio/administrators?userId=${encodeURIComponent(admin.id)}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to revoke access.");
      }

      setMessage(
        data.sessionsRevoked
          ? `Studio access revoked for ${admin.email}.`
          : `Studio membership removed for ${admin.email}. Session revocation could not be confirmed.`
      );

      await loadAdministrators();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    }
  }

  return (
    <main className="studio-dashboard">
      <aside className="studio-sidebar">
        <a href="/" className="studio-dashboard-brand">
          SéNak<span>®</span>
        </a>

        <p className="studio-sidebar-label">WORKSPACE</p>

        <nav className="studio-sidebar-nav">
          <a href="/studio">Overview</a>
          <a href="/studio/projects">Projects</a>
          <a href="/studio/services">Services</a>
          <a href="/studio/collective">Collective</a>
          <a href="/studio/homepage">Homepage</a>
          <a href="/studio/social-links">Social Links</a>
          <a href="/studio/enquiries">Enquiries</a>
          <a className="active" href="/studio/administrators">
            Administrators
          </a>
        </nav>

        <div className="studio-sidebar-bottom">
          <span>PRIVATE WORKSPACE</span>
          <a href="/">VIEW WEBSITE ↗</a>
        </div>
      </aside>

      <section className="studio-main">
        <header className="studio-topbar">
          <div>
            <span className="studio-topbar-label">
              SéNak / STUDIO
            </span>
            <h1>Administrators<span>.</span></h1>
          </div>
        </header>

        <div className="studio-welcome">
          <p className="studio-eyebrow">ACCESS CONTROL</p>
          <h2>
            THE PEOPLE BEHIND
            <br />
            THE <em>CONTROL ROOM.</em>
          </h2>
          <p>
            Invite people to manage SéNak with their own individual
            accounts. You can review who has access here.
          </p>
        </div>

        <div className="studio-section-heading">
          <div>
            <span>01 / ACCESS</span>
            <h2>Current administrators</h2>
          </div>
          <span className="studio-live-label">
            {administrators.length} FOUND
          </span>
        </div>

        <div className="studio-admin-search">
          <input
            type="search"
            placeholder="Search by name or email..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {error && <p className="studio-admin-error">{error}</p>}
        {message && <p className="studio-admin-success">{message}</p>}

        <div className="studio-admin-list">
          {loading ? (
            <p>Loading administrators...</p>
          ) : administrators.length === 0 ? (
            <p>No administrators found.</p>
          ) : (
            administrators.map((admin) => (
              <article className="studio-admin-card" key={admin.id}>
                <div className="studio-admin-avatar">
                  {(admin.name || admin.email || "?")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div className="studio-admin-details">
                  <h3>{admin.name || "Unnamed administrator"}</h3>
                  <p>{admin.email}</p>
                  <small>
                    {admin.isOwner
                      ? "ACCOUNT OWNER"
                      : admin.isCurrentUser
                        ? "YOUR ACCOUNT"
                        : "STUDIO ADMINISTRATOR"}
                  </small>
                </div>

                {admin.isOwner || admin.isCurrentUser ? (
                  <span className="studio-admin-protected">
                    PROTECTED
                  </span>
                ) : (
                  <button
                    type="button"
                    className="studio-admin-revoke"
                    onClick={() => revokeAdministrator(admin)}
                  >
                    REVOKE ACCESS
                  </button>
                )}
              </article>
            ))
          )}
        </div>

        <div className="studio-section-heading studio-admin-invite-heading">
          <div>
            <span>02 / INVITATIONS</span>
            <h2>Add an administrator</h2>
          </div>
        </div>

        <form
          className="studio-admin-form"
          onSubmit={inviteAdministrator}
        >
          <label htmlFor="admin-name">FULL NAME</label>
          <input
            id="admin-name"
            type="text"
            placeholder="Administrator's name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={100}
            required
          />

          <label htmlFor="admin-email">EMAIL ADDRESS</label>
          <input
            id="admin-email"
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            maxLength={254}
            required
          />

          <button type="submit" disabled={submitting}>
            {submitting ? "CREATING ACCOUNT..." : "ADD ADMINISTRATOR ↗"}
          </button>

          <p>
            Each administrator receives an individual account. A password
            setup email is requested after account creation.
          </p>
        </form>

        <div className="studio-bottom-note">
          <span>SéNak® STUDIO</span>
          <span>IDEAS FORGED INTO STORIES.</span>
        </div>
      </section>
    </main>
  );
}
