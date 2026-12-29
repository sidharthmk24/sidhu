"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import portfolio from "@/content/portfolio.json";

const links = [
  ["Work", "/work"], ["Process", "/#how-it-works"], ["Workflow", "/#mcp"],
  ["Projects", "/#library"], ["About", "/about"], ["Contact", "/#contact"],
];

type Props = { flat?: boolean; toggle?: () => void; toggleRef?: Ref<HTMLButtonElement> };

// Use the homepage's scoped nav, logo, menu and button styles on the React routes.
export default function WorkHeader({ flat, toggle, toggleRef }: Props) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const desktop = matchMedia("(width > 1024px)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, [open]);

  return (
    <header data-v-a799f99b className="app-nav app-nav--active work-nav"
      onKeyDown={e => {
        if (open && e.key === "Escape") {
          e.stopPropagation();
          setOpen(false);
          menuButton.current?.focus();
        }
      }}>
      {open && <div className="app-menu__scrim" data-v-4bed7237 onClick={() => setOpen(false)} />}
      <div className="app-nav__bar" data-v-a799f99b>
        <a href="/" className="app-nav__logo" aria-label={`${portfolio.name}, home`} data-v-a799f99b>
          <span className="logo-lockup app-nav__lockup" data-v-a799f99b data-v-a3457c20>
            <img className="logo-mark" src="/portfolio/mark.png" style={{width:"1.375rem",height:"1.375rem"}} alt="" />
            <img className="logo-wordmark" data-v-f9a31650 src="/portfolio/name.png" alt={portfolio.name} />
          </span>
          <img className="logo-mark app-nav__mark" data-v-a799f99b src="/portfolio/mark.png"
            style={{width:"2.25rem",height:"2.25rem"}} alt="" />
        </a>
        <nav className="app-nav__links" aria-label="Sections" data-v-a799f99b>
          {links.map(([label, url]) =>
            <a key={url} data-v-a799f99b className="app-nav__link" href={url}>
              <span data-label={label}>{label}</span>
            </a>)}
        </nav>
        <div className="app-nav__right" data-v-a799f99b>
          <button className="theme-toggle" type="button" aria-label="Dark mode" suppressHydrationWarning />
          <a className="app-nav__sign-in" data-v-a799f99b href={`mailto:${portfolio.email}`}>Email me</a>
          {toggle ? (
            <button ref={toggleRef} type="button" data-v-db62c44e
              className="app-button app-button--primary app-button--m view-switch"
              aria-pressed={flat} aria-label="Grid view" aria-controls="project-grid"
              onClick={() => { setOpen(false); toggle(); }}>
              <span className="app-button__skin" data-v-db62c44e />
              <span className="app-button__frame" data-v-db62c44e>
                <span className="app-button__content" data-v-db62c44e>
                  {flat ? "Orbit view" : "Grid view"}
                  <svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.55" aria-hidden="true">
                    <g><rect x="2" y="2" width="6" height="6" rx="1"/><rect x="12" y="2" width="6" height="6" rx="1"/>
                      <rect x="2" y="12" width="6" height="6" rx="1"/><rect x="12" y="12" width="6" height="6" rx="1"/></g>
                    <g><circle cx="10" cy="10" r="8"/><ellipse cx="10" cy="10" rx="3.6" ry="8"/><path d="M2 10h16"/></g>
                  </svg>
                </span>
              </span>
            </button>
          ) : (
            <a href="/work" data-v-db62c44e className="app-button app-button--primary app-button--m">
              <span className="app-button__skin" data-v-db62c44e />
              <span className="app-button__frame" data-v-db62c44e>View projects &nbsp; →</span>
            </a>
          )}
          <button type="button" ref={menuButton} className={`app-menu-button app-nav__menu-button${open ? " is-open" : ""}`}
            data-v-a799f99b data-v-48e754eb aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}>
            <span className="app-menu-button__bar" data-v-48e754eb />
            <span className="app-menu-button__bar" data-v-48e754eb />
          </button>
        </div>
      </div>
      {open && (
        <nav className="app-menu__panel" data-v-4bed7237 aria-label="Sections">
          {links.map(([label, url]) =>
            <a key={url} className="app-menu__link" data-v-4bed7237 href={url}>{label}</a>)}
          <a className="app-menu__link" data-v-4bed7237 href={`mailto:${portfolio.email}`}>Email me</a>
        </nav>
      )}
    </header>
  );
}
