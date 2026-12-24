const services = [
  { number: "01", title: "Film & video production", detail: "From the first concept to the final frame." },
  { number: "02", title: "Editing & post-production", detail: "Pacing, polish, sound and visual identity." },
  { number: "03", title: "Scripts & storytelling", detail: "Ideas shaped into stories people remember." },
  { number: "04", title: "Social media & content", detail: "Consistent creative built for every platform." },
  { number: "05", title: "PR & brand communication", detail: "The right story, reaching the right people." },
  { number: "06", title: "Creative campaigns", detail: "Concepts that connect culture, people and brands." }
];

const projects = [
  { tag: "FILM / DIRECTION", title: "Stories in motion", code: "FF—001", tone: "project-one" },
  { tag: "BRAND / CAMPAIGN", title: "Built to be remembered", code: "FF—002", tone: "project-two" },
  { tag: "SOCIAL / CONTENT", title: "Made for the moment", code: "FF—003", tone: "project-three" }
];

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a className="wordmark" href="#" aria-label="FRAMEFORGE home">FRAMEFORGE<span>®</span></a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#work">WORK</a>
          <a href="#services">WHAT WE DO</a>
          <a href="#collective">COLLECTIVE</a>
          <a href="#contact">CONTACT</a>
        </nav>
        <a className="header-cta" href="#contact">START A PROJECT <span>↗</span></a>
      </header>

      <section className="hero">
        <div className="hero-topline"><span>INDEPENDENT CREATIVE COLLECTIVE</span><span>BASED IN INDIA · WORKING EVERYWHERE</span></div>
        <div className="hero-title-wrap">
          <p className="eyebrow"><span className="orange-dot" /> IDEAS FORGED INTO STORIES.</p>
          <h1>WE MAKE<br />IDEAS <span className="outline-word">MOVE.</span></h1>
          <div className="hero-bottom">
            <p className="hero-copy">A collective of creators, filmmakers, editors and storytellers building work that makes people stop, feel and remember.</p>
            <a className="round-link" href="#work" aria-label="Explore our work">↓</a>
          </div>
        </div>
        <div className="hero-art" aria-label="Abstract cinematic visual">
          <div className="art-grid" />
          <div className="art-orbit orbit-a" />
          <div className="art-orbit orbit-b" />
          <div className="art-core"><span>FF</span></div>
          <div className="art-caption art-caption-left">A DIFFERENT POINT<br />OF VIEW.</div>
          <div className="art-caption art-caption-right">VOL. 001<br />THE BEGINNING</div>
          <div className="art-index">FRAME / 001</div>
        </div>
        <div className="hero-foot"><span>SCROLL TO EXPLORE</span><span>01 — 06</span></div>
      </section>

      <div className="ticker" aria-label="Our disciplines">
        <div className="ticker-track">
          {Array.from({ length: 2 }).map((_, i) => (
            <span key={i}>FILMMAKING <b>✳</b> EDITING <b>✳</b> STORYTELLING <b>✳</b> CULTURE <b>✳</b> DIGITAL <b>✳</b> </span>
          ))}
        </div>
      </div>

      <section className="section work-section" id="work">
        <div className="section-heading">
          <div><p className="eyebrow">01 / SELECTED WORK</p><h2>MADE TO<br /><em>MAKE YOU LOOK.</em></h2></div>
          <p className="section-note">A growing collection of frames, ideas and collaborations. This is where our stories will live.</p>
        </div>
        <div className="project-grid">
          {projects.map((project) => (
            <article className={`project-card ${project.tone}`} key={project.code}>
              <div className="project-visual">
                <span className="project-code">{project.code}</span>
                <span className="visual-mark">F<span>/</span>F</span>
                <span className="project-open">↗</span>
              </div>
              <div className="project-meta"><span>{project.tag}</span><span>{project.title}</span></div>
            </article>
          ))}
        </div>
        <p className="placeholder-note">PROJECT PREVIEWS ARE PLACEHOLDERS — YOUR REAL WORK WILL BE ADDED THROUGH THE STUDIO DASHBOARD.</p>
      </section>

      <section className="services-section" id="services">
        <div className="section section-inner">
          <div className="section-heading">
            <div><p className="eyebrow">02 / WHAT WE DO</p><h2>ONE COLLECTIVE.<br /><em>MANY DISCIPLINES.</em></h2></div>
            <p className="section-note">From the first line on a page to the final cut on screen, we bring the right creative minds around the same table.</p>
          </div>
          <div className="service-list">
            {services.map((service) => (
              <div className="service-row" key={service.number}>
                <span className="service-number">{service.number}</span>
                <h3>{service.title}</h3>
                <p>{service.detail}</p>
                <span className="service-arrow">↗</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="collective-section section" id="collective">
        <p className="eyebrow">03 / THE COLLECTIVE</p>
        <div className="collective-layout">
          <h2>GOOD WORK<br />IS NEVER A<br /><em>SOLO ACT.</em></h2>
          <div className="collective-copy">
            <div className="collective-symbol">✳</div>
            <p>We bring different perspectives, skills and creative instincts together. No fixed mould. No one-size-fits-all team. Just the right people, united by the work.</p>
            <p className="small-copy">CREATORS · EDITORS · WRITERS · FILMMAKERS · STRATEGISTS · COLLABORATORS</p>
          </div>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div className="section contact-inner">
          <p className="eyebrow">04 / HAVE A GOOD ONE IN MIND?</p>
          <h2>LET'S MAKE<br />SOMETHING <em>MATTER.</em></h2>
          <div className="contact-bottom">
            <p>Have a project, a question or an idea that needs a team? Tell us what you're thinking.</p>
            <a className="contact-button" href="mailto:hello@frameforge.studio?subject=Project%20enquiry">TELL US ABOUT IT <span>↗</span></a>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <a className="wordmark" href="#">FRAMEFORGE<span>®</span></a>
        <span>IDEAS FORGED INTO STORIES.</span>
        <span>© {new Date().getFullYear()} FRAMEFORGE COLLECTIVE</span>
      </footer>
    </main>
  );
}
