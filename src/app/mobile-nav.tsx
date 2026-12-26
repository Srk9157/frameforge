
"use client";

import { useState } from "react";

export default function MobileNav() {
  const [open, setOpen] = useState(false);

  const closeMenu = () => setOpen(false);

  return (
    <div className="mobile-nav">
      <button
        type="button"
        className="mobile-menu-button"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        aria-controls="mobile-navigation"
        onClick={() => setOpen(!open)}
      >
        <span>{open ? "CLOSE" : "MENU"}</span>
        <span className="mobile-menu-icon" aria-hidden="true">
          {open ? "×" : "☰"}
        </span>
      </button>

      {open && (
        <nav
          id="mobile-navigation"
          className="mobile-menu-panel"
          aria-label="Mobile navigation"
        >
          <a href="#work" onClick={closeMenu}>01 / WORK</a>
          <a href="#services" onClick={closeMenu}>02 / WHAT WE DO</a>
          <a href="#collective" onClick={closeMenu}>03 / COLLECTIVE</a>
          <a href="#contact" onClick={closeMenu}>04 / CONTACT</a>

          <a
            href="#contact"
            className="mobile-menu-cta"
            onClick={closeMenu}
          >
            START A PROJECT ↗
          </a>
        </nav>
      )}
    </div>
  );
}
