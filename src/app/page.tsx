
import MobileNav from "./mobile-nav";
import ContactForm from "./contact-form";
import type { Metadata } from "next";
import {
  PublicHero,
  PublicProjects,
  PublicServices,
  PublicSocialLinks,
  PublicCollective,
} from "./public-content";

export const metadata: Metadata = {
  title: "FRAMEFORGE — Ideas forged into stories",
  description:
    "An independent creative collective bringing together filmmakers, creators, editors, writers and strategists to turn ideas into powerful visual experiences.",
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a className="wordmark" href="#" aria-label="FRAMEFORGE home">
          FRAMEFORGE<span>®</span>
        </a>

        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#work">WORK</a>
          <a href="#services">WHAT WE DO</a>
          <a href="#collective">COLLECTIVE</a>
          <a href="#contact">CONTACT</a>
        </nav>

        <a className="header-cta" href="#contact">
          START A PROJECT <span>↗</span>
        </a>

        <MobileNav />
      </header>

      {/* Dynamic homepage hero managed from Studio */}
      <PublicHero />

      <div className="ticker" aria-label="Our disciplines">
        <div className="ticker-track">
          {Array.from({ length: 2 }).map((_, i) => (
            <span key={i}>
              FILMMAKING <b>✳</b> EDITING <b>✳</b> STORYTELLING <b>✳</b>{" "}
              CULTURE <b>✳</b> DIGITAL <b>✳</b>{" "}
            </span>
          ))}
        </div>
      </div>

      <section className="section work-section" id="work">
        <div className="section-heading">
          <div>
            <p className="eyebrow">01 / SELECTED WORK</p>
            <h2>
              MADE TO<br />
              <em>MAKE YOU LOOK.</em>
            </h2>
          </div>

          <p className="section-note">
            A growing collection of frames, ideas and collaborations.
            This is where our stories will live.
          </p>
        </div>

        <PublicProjects />
      </section>

      <section className="services-section" id="services">
        <div className="section section-inner">
          <div className="section-heading">
            <div>
              <p className="eyebrow">02 / WHAT WE DO</p>
              <h2>
                ONE COLLECTIVE.<br />
                <em>MANY DISCIPLINES.</em>
              </h2>
            </div>

            <p className="section-note">
              From the first line on a page to the final cut on screen,
              we bring the right creative minds around the same table.
            </p>
          </div>

          <PublicServices />
        </div>
      </section>

      <section className="collective-section section" id="collective">
        <p className="eyebrow">03 / THE COLLECTIVE</p>

        <div className="collective-layout">
          <h2>
            GOOD WORK<br />
            IS NEVER A<br />
            <em>SOLO ACT.</em>
          </h2>

          <div className="collective-copy">
            <div className="collective-symbol">✳</div>

            <p>
              We bring different perspectives, skills and creative instincts
              together. No fixed mould. No one-size-fits-all team. Just the
              right people, united by the work.
            </p>

            <p className="small-copy">
              CREATORS · EDITORS · WRITERS · FILMMAKERS · STRATEGISTS ·
              COLLABORATORS
            </p>
          </div>
        </div>

        <PublicCollective />
      </section>

      <section className="contact-section" id="contact">
        <div className="section contact-inner">
          <p className="eyebrow">04 / HAVE A GOOD ONE IN MIND?</p>

          <h2>
            LET'S MAKE<br />
            SOMETHING <em>MATTER.</em>
          </h2>

          <div className="contact-bottom">
            <p>
              Have a project, a question or an idea that needs a team?
              Tell us what you're thinking.
            </p>

            <ContactForm />
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <a className="wordmark" href="#" aria-label="FRAMEFORGE home">
          FRAMEFORGE<span>®</span>
        </a>

        <span>IDEAS FORGED INTO STORIES.</span>

        <PublicSocialLinks />

        <span>
          © {new Date().getFullYear()} FRAMEFORGE COLLECTIVE
        </span>
      </footer>
    </main>
  );
}
