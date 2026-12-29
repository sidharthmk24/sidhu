// The story renderer supplies "comes" (0–1 on entry) and "step" (0–4,
// followed by the closing headline). All motion is a function of that clock.
const title = "Interface studies";
const projects = [
  "Landing page", "Client workspace", "Storefront",
  "Analytics", "Order tracker", "Assistant",
  "Responsive layout", "Checkout", "System status",
].map((name, index) => ({ name, src: `/pictures/${index + 1}.webp` }));

const files = [
  {
    name: "projects.ts",
    source: `export const title = "${title}"

export const projects = [
${projects.map(({ name }) => `  "${name}",`).join("\n")}
].map((name, index) => ({
  name,
  src: \`/pictures/\${index + 1}.webp\`,
}))`,
  },
  {
    name: "Gallery.tsx",
    source: `import { title, projects }
  from "./projects"

export function Gallery() {
  return (
    <section>
      <h1>{title}</h1>
      <div className="gallery">
        {projects.map(({ name, src }) => (
          <img key={src} src={src}
            alt={name} />
        ))}
      </div>
    </section>
  )
}`,
  },
  {
    name: "gallery.css",
    source: `.gallery {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.gallery img {
  width: 100%;
  aspect-ratio: 5 / 4;
  object-fit: cover;
  border-radius: 0.75rem;
}

@media (width < 640px) {
  .gallery { grid-template-columns: 1fr; }
}`,
  },
];

export function ease(value, start, end) {
  const t = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// Fade the actual incoming WebGL cards, including those outside the panel.
// Leave the canvas clear while the HTML editor and browser own the panel.
export function fadeProcessCards(cards, comes) {
  if (comes >= 0.72) return [];
  return cards.map((card, index) => ({
    ...card,
    shows: (card.shows ?? 1) * (1 - ease(comes, index * 0.02, 0.48 + index * 0.03)),
  }));
}

// The original wall lives in a narrow slot in a screenshot. Fit its posters
// to the whole panel until the existing full-screen zoom catches up.
export function fitProcessWall(scene, frame, stage) {
  const { cut } = scene;
  const scale = Math.max(1, Math.min(cut.width, frame.width) / stage.width);
  const x = (Math.max(0, cut.left) + Math.min(cut.left + cut.width, frame.width)) / 2;
  const y = (Math.max(0, cut.top) + Math.min(cut.top + cut.height, frame.height)) / 2;
  const dx = stage.left + stage.width / 2 - frame.width / 2;
  const dy = frame.height / 2 - stage.top - stage.height / 2;
  scene.cards = scene.cards.filter(card => card.picture <= 9).map(card => {
    if (card.picture === 9) return card; // dark panel
    const [left, top, depth] = card.at;
    return {
      ...card,
      size: card.size * scale,
      at: [
        x - frame.width / 2 + (left - dx) * scale,
        frame.height / 2 - y + (top - dy) * scale,
        depth,
      ],
      clip: 1,
    };
  });
}

// Tokenize the short samples once. Revealing text only changes the
// clipping width of the current line, including when the reader scrolls back.
function makeCode(source) {
  const block = document.createElement("code");
  const tokens = /"[^"]*"|`[^`]*`|[\w-]+|[^\w-]/g;
  const lines = source.split("\n").map(text => {
    const row = document.createElement("span");
    const content = document.createElement("span");
    for (const token of text.match(tokens) ?? []) {
      let color;
      if (/^["`]/.test(token)) color = "string";
      else if (/^(export|const|function|return|import|from|media|type|async|await)$/.test(token)) color = "keyword";
      else if (/^(Gallery|map|repeat|section|div|img|h1|Compare|Lamp|byRoom|filter|test|expect|article|header|p|press|toBeFocused)$/.test(token)) color = "function";
      else if (/^\d/.test(token)) color = "number";
      else if (/^[a-z]/.test(token)) color = "name";
      if (!color) {
        content.append(token);
        continue;
      }
      const span = document.createElement("span");
      span.className = "syntax-" + color;
      span.textContent = token;
      content.append(span);
    }
    row.append(content);
    block.append(row);
    return { row, length: text.length };
  });
  let last = -1;
  function type(progress) {
    const count = Math.floor(source.length * progress);
    if (count === last) return;
    last = count;
    let remaining = count;
    for (const { row, length } of lines) {
      const current = remaining >= 0 && remaining <= length;
      row.hidden = remaining < 0;
      row.classList.toggle("is-typing", current);
      if (current) row.style.setProperty("--chars", remaining + "ch");
      remaining -= length + 1;
    }
  }
  return { block, type };
}

export function mountEditor(host, samples, path) {
  const languages = { ts: "TypeScript", tsx: "TypeScript JSX", css: "CSS" };
  const extensions = samples.map(sample => sample.name.split(".").pop());
  host.insertAdjacentHTML("afterbegin", `
    <div class="process-editor">
      <div class="process-bar"><span class="process-lights"></span>${path}</div>
      <div class="process-tabs">
        ${samples.map((file, i) => `<span data-lang="${extensions[i]}">${file.name}</span>`).join("")}
      </div>
      <pre class="process-code"></pre>
      <div class="process-status">
        <span>✓ &nbsp;main</span><span>UTF-8</span><span>TypeScript</span>
      </div>
    </div>`);
  const editor = host.querySelector(".process-editor");
  const tabs = editor.querySelectorAll(".process-tabs > span");
  const status = editor.querySelector(".process-status span:last-child");
  const code = editor.querySelector(".process-code");
  const pages = samples.map(sample => makeCode(sample.source));
  code.append(...pages.map(page => page.block));
  let active = -1;

  function render(step, reduced, progressFor) {
    const file = Math.max(0, Math.min(pages.length - 1, Math.floor(step)));
    if (file !== active) {
      active = file;
      tabs.forEach((tab, i) => tab.classList.toggle("is-active", i === file));
      status.textContent = languages[extensions[file]];
    }
    pages.forEach(({ block, type }, index) => {
      const local = step - index;
      const arrive = index === 0 ? 1 : ease(local, -0.12, 0.06);
      const depart = index === pages.length - 1 ? 0 : ease(local, 0.88, 1.06);
      const opacity = reduced ? Number(index === file) : arrive - depart;
      block.style.opacity = opacity;
      if (!opacity) return;
      type(reduced ? 1 : progressFor(index, local));
      block.style.transform = reduced ? "" : `translateY(${(1 - arrive - depart) * 6}%)`;
    });
  }
  return { editor, render };
}

function mountPreview(host) {
  host.innerHTML = `
    <div class="process-browser">
      <div class="process-bar">
        <span class="process-lights"></span>
        <span class="process-address">localhost:3000/work</span>
        <span class="process-menu"></span>
      </div>
      <div class="process-site">
        <div class="process-nav">
          <span class="process-brand">Studio</span>
          <span>Work</span><span>About</span><span>Contact ↗</span>
        </div>
        <div class="process-heading">${title}<sup>0${projects.length}</sup></div>
        <div class="process-gallery">
          ${projects.map(({ name, src }) => `<img src="${src}" alt="${name}" decoding="async">`).join("")}
        </div>
      </div>
    </div>`;
  const { editor, render } = mountEditor(host, files, "studio / src");
  const browser = host.querySelector(".process-browser");
  const images = host.querySelectorAll(".process-gallery img");
  let lastTheme = -1;

  return (comes, step, theme, reduced) => {
    const enter = reduced ? 1 : ease(comes, 0.22, 0.87);
    const leave = ease(step, 6.25, 6.95);
    host.style.opacity = enter * (1 - leave);
    host.style.transform = `translateY(${(1 - enter) * 18}%)`;
    const show = reduced ? Number(step >= 3) : ease(step, 3, 3.24);
    render(step, reduced, (index, local) => index === 0
      ? 0.17 + 0.83 * ease(step, -0.8, 0.65)
      : 0.32 + 0.68 * ease(local, 0, 0.65));
    const color = step >= 2 && step < 3.1 ? Math.round(theme) : 0;
    if (color !== lastTheme) {
      host.dataset.theme = color;
      lastTheme = color;
    }
    editor.style.opacity = 1 - show;
    editor.style.transform = `scale(${1 - 0.07 * show})`;
    browser.style.opacity = show;
    browser.style.transform = `translateY(${(1 - show) * 7}%) scale(${0.95 + show * 0.05})`;
    images.forEach((image, index) => {
      const start = 3.08 + index * 0.042;
      const reveal = reduced ? show : ease(step, start, start + 0.24);
      image.style.opacity = reveal;
      image.style.transform = `translateY(${(1 - reveal) * 19}%) scale(${0.94 + reveal * 0.06})`;
    });
  };
}

export function createProcessPreview() {
  let draw;
  return (host, comes, step, theme, reduced) => {
    if (!host || comes <= 0 || step >= 7) return;
    draw ??= mountPreview(host);
    draw(comes, step, theme, reduced);
  };
}
