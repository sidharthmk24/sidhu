"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { mountGrid } from "./grid";
import WorkHeader from "./work-header";

type Project = { slug: string; name: string; kind: string; tools: string; cover: string };

export default function Gallery({ projects }: { projects: Project[] }) {
  const surface = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const controls = useRef<ReturnType<typeof mountGrid> | null>(null);
  const flipRects = useRef<Map<number, DOMRect> | null>(null);
  const [flat, setFlat] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setPaused(motion.matches);
    syncMotion();
    motion.addEventListener("change", syncMotion);
    const grid = mountGrid(surface.current!, projects, (index) => {
      window.location.href = `/work/${projects[index].slug}`;
    });
    controls.current = grid;
    return () => {
      motion.removeEventListener("change", syncMotion);
      grid.destroy();
    };
  }, [projects]);

  useEffect(() => {
    controls.current?.setMotion(!paused, !flat);
  }, [paused, flat]);

  function handleToggle() {
    if (!flat && controls.current) {
      flipRects.current = controls.current.getCardRects();
    } else {
      flipRects.current = null;
    }
    setFlat((prev) => !prev);
  }

  useLayoutEffect(() => {
    if (!flat || !gridRef.current) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const cards = Array.from(gridRef.current.querySelectorAll<HTMLElement>("[data-card-index]"));
    const rects = flipRects.current;
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;

    for (const card of cards) {
      const idx = Number(card.dataset.cardIndex);
      const last = card.getBoundingClientRect();
      const first = rects?.get(idx);

      card.style.transition = "none";
      if (first) {
        const dx = first.left - last.left;
        const dy = first.top - last.top;
        const sx = first.width / last.width;
        const sy = first.height / last.height;
        card.style.transformOrigin = "top left";
        card.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`;
        card.style.opacity = "0.75";
      } else {
        const dx = (cx - (last.left + last.width / 2)) * 0.25;
        const dy = (cy - (last.top + last.height / 2)) * 0.25 + 40;
        card.style.transformOrigin = "center center";
        card.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(0.82)`;
        card.style.opacity = "0";
      }
    }

    // Force layout flush before playing the FLIP transition.
    void gridRef.current.offsetHeight;

    const raf = requestAnimationFrame(() => {
      cards.forEach((card, i) => {
        const delay = i * 35;
        card.style.transition = `transform 680ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, opacity 420ms ease ${delay}ms, border-color 200ms ease`;
        card.style.transform = "translate3d(0, 0, 0) scale(1)";
        card.style.opacity = "1";
      });
    });

    return () => cancelAnimationFrame(raf);
  }, [flat]);

  return (
    <div className="work-shell" data-view={flat ? "grid" : "orbit"}>
      <WorkHeader flat={flat} toggle={handleToggle} toggleRef={toggleRef} />

      <div
        className={`atlas-stage${flat ? " is-hidden" : ""}`}
        ref={surface}
        aria-hidden={flat}
      />

      <main
        id="project-grid"
        className={`work-grid-wrap${flat ? " is-open" : ""}`}
        hidden={!flat}
      >
        <div className="work-grid-head">
          <h1>Selected work</h1>
          <p>{projects.length} projects in web, product, and interactive motion.</p>
        </div>
        <div className="work-grid" ref={gridRef}>
          {projects.map((p, index) => (
            <a
              key={p.slug}
              href={`/work/${p.slug}`}
              className="work-grid-card"
              data-card-index={index}
            >
              <div className="work-grid-media">
                <img src={p.cover} alt={p.name} loading="eager" />
              </div>
              <div className="work-grid-meta">
                <div className="work-grid-top">
                  <h2>{p.name}</h2>
                  <span>{p.kind}</span>
                </div>
                <p>{p.tools}</p>
              </div>
            </a>
          ))}
        </div>
      </main>
    </div>
  );
}
