type Cover = { name: string; cover: string };
const mod = (x: number, n: number) => ((x % n) + n) % n;

// A project takes four by two cells, with two empty cells between neighbours.
// Project each strip onto the same curve, so artwork and grid share their edges.
export function mountGrid(root: HTMLElement, projects: Cover[], open: (i: number, origin: string) => void) {
  const controller = new AbortController();
  const { signal } = controller;
  const world = document.createElement("div");
  world.className = "atlas-world";
  const lat = document.createElement("span");
  const lon = document.createElement("span");
  lat.className = "atlas-lat";
  lon.className = "atlas-lon";
  root.append(world, lat, lon);
  const bands: HTMLDivElement[] = [];
  const unit = 100;
  let w = 0, h = 0, cell = 0, depth = 0, columns = 0;
  let x = 0, y = -.95, targetX = 0, targetY = y;
  let active = true, motion = true, mobile = false, initialized = false;
  let frame = 0, last = 0, idleUntil = 0;
  let drag: { id: number; x: number; y: number; moved: boolean; tile: HTMLElement | null } | null = null;

  function resize() {
    w = root.clientWidth;
    h = root.clientHeight;
    if (!w || !h) return;
    const wasMobile = mobile;
    mobile = w <= 760;
    cell = mobile ? Math.min(w / 6.3, h / 6) : Math.min(w / 14.65, h / 5.5);
    depth = h / (cell * (mobile ? .93 : .755));
    if (!initialized || wasMobile !== mobile) x = targetX = mobile ? .35 : 3.4;
    initialized = true;
    columns = Math.ceil(w / (cell * .45 * 12)) + 1;
    world.replaceChildren();
    bands.length = 0;
    for (let i = 0; i < Math.ceil(depth / 2) + 1; i++) {
      const band = document.createElement("div");
      band.className = "atlas-band";
      band.style.width = (2 * columns + 1) * unit * 6 + "px";
      world.append(band);
      bands.push(band);
    }
    render();
    request();
  }

  function project(z: number) {
    const t = z / depth;
    const p = mobile ? .65 * t + .7 * t ** 2 - .35 * t ** 3 : .47 * t + .82 * t ** 2 - .29 * t ** 3;
    const scale = mobile ? 1 - .47 * Math.max(0, 1 - p * 1.3) ** 3 :
      Math.max(.28, .46 + .94 * p - .4 * p * p);
    return { top: p * h, size: scale * cell };
  }

  function populate(band: HTMLDivElement, row: number, start: number) {
    const key = row % 2 ? "gap" : row + "/" + start;
    if (band.dataset.key === key) return;
    band.dataset.key = key;
    if (row % 2) {
      band.replaceChildren();
      return;
    }
    const r = row / 2;
    for (let col = 0; col < columns * 2 + 1; col++) {
      const index = mod(start + col + 3 * r + Math.floor(r / 2), projects.length);
      const project = projects[index];
      let tile = band.children[col] as HTMLImageElement;
      if (!tile) {
        tile = document.createElement("img");
        tile.draggable = false;
        tile.style.left = col * 6 * unit + "px";
        band.append(tile);
      }
      tile.src = project.cover;
      tile.alt = project.name;
      tile.dataset.index = String(index);
    }
  }

  function render() {
    const first = Math.floor(y / 2);
    const start = Math.floor(-x / 6) - columns;
    const left = start * 6 + x - 2;
    bands.forEach((band, i) => {
      const row = first + i;
      const z = row * 2 - y;
      const a = project(z);
      const b = project(z + 2);
      populate(band, row, start);
      // Perspective divide makes the top and bottom of adjacent strips coincide.
      const ratio = a.size / b.size;
      const k = a.size / unit;
      const dy = (b.top * ratio - a.top) / (2 * unit);
      const dw = (ratio - 1) / (2 * unit);
      band.style.transform = `matrix3d(${k},0,0,0,0,${dy},0,${dw},0,0,1,0,${left * a.size},${a.top},0,1)`;
    });
    lat.textContent = mod(57.858646 + y * 9, 180).toFixed(6);
    lon.textContent = mod(77.784123 + x * 7, 360).toFixed(6);
  }

  function request() {
    if (!frame && active && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function tick(now: number) {
    frame = 0;
    if (!active || !w || !h) return;
    const dt = Math.min(50, now - last) / 1000;
    last = now;
    const auto = motion && !drag && now > idleUntil;
    if (auto) {
      targetY += dt * .34;
      if (!mobile) targetX += dt * .28 * Math.cos(now / 10500);
    }
    const ease = !motion || drag ? 1 : 1 - Math.exp(-dt * 10);
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    render();
    if ((motion && !drag) || Math.abs(targetX - x) + Math.abs(targetY - y) > .001) request();
  }

  root.addEventListener("wheel", e => {
    if (e.ctrlKey) return;
    e.preventDefault();
    const multiplier = (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? h : 1) / cell;
    targetX -= (e.deltaX || (e.shiftKey ? e.deltaY : 0)) * multiplier;
    if (!e.shiftKey) targetY += e.deltaY * multiplier;
    idleUntil = performance.now() + 2300;
    request();
  }, { passive: false, signal });

  root.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button !== 0) return;
    const tile = (e.target as HTMLElement).closest<HTMLElement>("[data-index]");
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, tile };
    root.setPointerCapture(e.pointerId);
    targetX = x;
    targetY = y;
  }, { signal });

  root.addEventListener("pointermove", e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    targetX += dx / cell;
    targetY -= dy / cell;
    drag.x = e.clientX;
    drag.y = e.clientY;
    request();
  }, { signal });

  root.addEventListener("pointerup", e => {
    if (!drag || drag.id !== e.pointerId) return;
    if (!drag.moved && drag.tile) {
      const rect = drag.tile.getBoundingClientRect();
      open(Number(drag.tile.dataset.index),
        `${rect.left + rect.width / 2}px ${rect.top + rect.height / 2 - root.getBoundingClientRect().top}px`);
    }
  }, { signal });

  root.addEventListener("lostpointercapture", () => {
    drag = null;
    idleUntil = performance.now() + 1800;
    request();
  }, { signal });
  document.addEventListener("visibilitychange", request, { signal });
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  resize();
  return {
    setMotion(play: boolean, visible: boolean) {
      motion = play;
      active = visible;
      request();
    },
    getCardRects() {
      const rects = new Map<number, DOMRect>();
      const cy = window.innerHeight / 2;
      const cx = window.innerWidth / 2;
      const bestDist = new Map<number, number>();
      for (const img of root.querySelectorAll<HTMLImageElement>("img[data-index]")) {
        const idx = Number(img.dataset.index);
        const r = img.getBoundingClientRect();
        if (r.width < 10 || r.height < 10) continue;
        if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) continue;
        const d = Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy);
        if (!bestDist.has(idx) || d < bestDist.get(idx)!) {
          bestDist.set(idx, d);
          rects.set(idx, r);
        }
      }
      return rects;
    },
    destroy() {
      controller.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      root.replaceChildren();
    },
  };
}
