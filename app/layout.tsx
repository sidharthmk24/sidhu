import type { Viewport } from "next";
import type { ReactNode } from "react";
import documents from "@/content/documents.json";
import "./globals.css";

const { globals } = documents;

// Run before paint on every static route. The home and work headers are
// owned by different renderers, so delegate clicks to their shared button.
const themeScript = `(() => {
  const key = "portfolio-theme";
  const root = document.documentElement;
  function apply(dark) {
    root.dataset.theme = dark ? "dark" : "light";
    const button = document.querySelector(".theme-toggle");
    if (!button) return;
    button.setAttribute("aria-pressed", String(dark));
    button.title = dark ? "Switch to light mode" : "Switch to dark mode";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(root).getPropertyValue("--bg").trim();
  }
  function restore() {
    try {
      const saved = localStorage.getItem(key);
      apply(saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches);
    } catch {}
  }
  restore();
  document.addEventListener("DOMContentLoaded", () => apply(root.dataset.theme === "dark"));
  document.addEventListener("click", event => {
    if (!event.target.closest?.(".theme-toggle")) return;
    apply(root.dataset.theme !== "dark");
    try { localStorage.setItem(key, root.dataset.theme); } catch {}
  });
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) restore();
  });
  window.addEventListener("pageshow", event => { if (event.persisted) restore(); });
})();`;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" translate="no" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="importmap" dangerouslySetInnerHTML={{ __html: globals.importMap }} />
        <script dangerouslySetInnerHTML={{ __html: globals.startup }} />
        <style id="theme-tokens" dangerouslySetInnerHTML={{ __html: globals.tokens }} />
        <noscript dangerouslySetInnerHTML={{ __html: globals.noscript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
