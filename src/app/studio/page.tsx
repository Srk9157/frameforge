import LogoutButton from "./logout-button";
import { requireStudioAdmin } from "@/lib/studio-auth";

export default async function StudioDashboard() {
  const user = await requireStudioAdmin();

  return (
    <main className="studio-dashboard">
      <aside className="studio-sidebar">
        <a href="/" className="studio-dashboard-brand">
          SéNak<span>®</span>
        </a>

        <p className="studio-sidebar-label">WORKSPACE</p>

        <nav className="studio-sidebar-nav">
          <a className="active" href="/studio">Overview</a>
          <a href="/studio/projects">Projects</a>
          <a href="/studio/services">Services</a>
          <a href="/studio/collective">Collective</a>
<a href="/studio/homepage">Homepage</a>
<a href="/studio/social-links">Social Links</a>
<a href="/studio/enquiries">Enquiries</a>
<a href="/studio/administrators">Administrators</a>

          <a href="#settings">Site settings</a>
        </nav>

       <div className="studio-sidebar-bottom">
  <span>PRIVATE WORKSPACE</span>
  <LogoutButton />
  <a href="/">VIEW WEBSITE â†—</a>
</div>
      </aside>

      <section className="studio-main">
        <header className="studio-topbar">
          <div>
            <span className="studio-topbar-label">SéNak / STUDIO</span>
            <h1>Overview<span>.</span></h1>
          </div>
          <div className="studio-user">
            <span className="studio-user-dot" />
            <div>
              <strong>{user.name || "Studio administrator"}</strong>
              <small>{user.email}</small>
            </div>
          </div>
        </header>

        <div className="studio-welcome">
          <p className="studio-eyebrow">YOUR CREATIVE WORKSPACE</p>
          <h2>GOOD TO HAVE YOU<br />BACK IN THE <em>FRAME.</em></h2>
          <p>
            Your ideas, projects and collective work come together here.
            This is the control room for SéNak.
          </p>
        </div>

        <div className="studio-section-heading">
          <div>
            <span>01 / WORKSPACE</span>
            <h2>Your workspace</h2>
          </div>
          <span className="studio-live-label">ADMIN ACCESS VERIFIED</span>
        </div>

        <div className="studio-overview-grid">
          <article className="studio-overview-card">
            <span>01</span>
            <h3>Projects</h3>
            <p>Manage films, campaigns and creative work.</p>
            <small>PORTFOLIO MANAGEMENT</small>
          </article>

          <article className="studio-overview-card">
            <span>02</span>
            <h3>Services</h3>
            <p>Update what SéNak offers.</p>
            <small>CREATIVE DISCIPLINES</small>
          </article>

          <article className="studio-overview-card">
            <span>03</span>
            <h3>Collective</h3>
            <p>Manage the people behind the work.</p>
            <small>TEAM MANAGEMENT</small>
          </article>

          <article className="studio-overview-card">
            <span>04</span>
            <h3>Enquiries</h3>
            <p>Review incoming project enquiries.</p>
            <small>CLIENT COMMUNICATION</small>
          </article>
        </div>

        <div className="studio-bottom-note">
          <span>SéNak® STUDIO</span>
          <span>IDEAS FORGED INTO STORIES.</span>
        </div>
      </section>
    </main>
  );
}
