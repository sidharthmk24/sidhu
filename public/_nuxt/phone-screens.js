// The phone mesh maps the entire texture onto a 402 × 874 point display.
// Lay out type and controls in those coordinates, then scale with the mesh.
// Only the illustrations come from the old, horizontally cropped screenshots.
const width = 402;
const height = 874;
const inset = 22;
const right = width - inset;
const inner = right - inset;
const mint = "#88f4d3";
const white = "#fafbfc";
const muted = "#b5bfc1";
const dark = "#14191a";
const ink = "#171723";
const lime = "#dcfb53";

function drawing(ctx, image) {
  function box(x, y, w, h, fill, radius = 0) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
  }

  function text(value, x, y, size, color, weight = 500, align = "left", max = right - x) {
    ctx.font = weight + " " + size + 'px "Inter Tight", Arial, sans-serif';
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(value, x, y, max);
  }

  function photo([sx, sy, sw, sh], x, y, w, h, radius = 14) {
    const scale = Math.max(w / sw, h / sh);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.clip();
    ctx.drawImage(image, sx * image.width / width, sy * image.height / height,
      sw * image.width / width, sh * image.height / height,
      x + (w - sw * scale) / 2, y + (h - sh * scale) / 2, sw * scale, sh * scale);
    ctx.restore();
  }

  function pill(label, x, y, w, h, bg, fg) {
    box(x, y, w, h, bg, h / 2);
    text(label, x + w / 2, y + h / 2 + 5, 15, fg, 600, "center", w - 14);
  }

  return { box, text, photo, pill };
}

function header(ui, bg, fg, accent, tabs) {
  const { box, text } = ui;
  box(0, 0, width, height, bg);
  // Keep the island at x 137–263, y 16–52 clear even during the sheet reveal.
  text("9:41", 58, 41, 17, fg, 650);
  for (let i = 0; i < 4; i++) box(294 + i * 6, 36 - i * 3, 4, 5 + i * 3, fg, 1);
  box(326, 28, 26, 13, fg, 4);
  box(328, 30, 22, 9, bg, 2);
  box(330, 32, 17, 5, fg, 1);
  box(353, 32, 2, 5, fg, 1);

  const slot = inner / tabs.length;
  tabs.forEach((tab, i) => {
    const center = inset + slot * (i + 0.5);
    text(tab, center, 94, 16, i ? fg + "c0" : fg, i ? 500 : 650, "center", slot - 6);
  });
  box(inset, 112, inner, 1, fg + "30");
  box(inset + 9, 110, slot - 18, 3, accent, 1.5);
}

function workspace(ui, library) {
  const { text, box, pill } = ui;
  header(ui, dark, white, mint, ["Projects", "Work", "Lab", "About"]);
  text("STUDIO  /  WORKSPACE", inset, 150, 13, mint, 650);
  // These bounds match the animated sheet and fixed capsule in the shader.
  if (library) {
    box(0, 168, width, height - 168, white, 22);
    designLibrary(ui);
  } else {
    tracker(ui);
  }
  box(16, 797, 370, 63, library ? "#e7ebee" : "#252c2d", 32);
  pill("Projects", 23, 804, 116, 49, library ? "#e7ebee" : mint, dark);
  pill("Library", 143, 804, 116, 49, library ? dark : "#252c2d", white);
  text("Profile", 319, 834, 15, library ? dark : white, 600, "center", 90);
}

function tracker({ box, text, photo, pill }) {
  text("Work in progress", inset, 201, 31, white, 600, "left", inner - 96);
  pill("+ New", right - 80, 171, 80, 38, mint, dark);
  text("Track current builds and upcoming releases.", inset, 233, 16, muted);
  photo([210, 232, 192, 210], inset, 258, inner, 184);
  box(inset, 258, inner, 184, "#2d0e0060", 14);
  text("FEATURED PROJECT", 40, 293, 13, white, 650);
  text("Kinetic Pavilion", 40, 385, 30, white, 600);
  text("Interactive installation  ·  Spatial", 40, 415, 16, white);

  const status = 168;
  const bar = 276;
  const track = right - bar - 44;
  text("Project", inset, 480, 15, muted);
  text("Status", status, 480, 15, muted);
  text("Progress", bar, 480, 15, muted);
  const rows = [
    ["Field Grid", "Generative · Web", "In progress", 72],
    ["Light Atlas", "Data · Visual", "Review", 56],
    ["Moss Library", "Asset · Design", "In progress", 88],
    ["Studio Site", "Brand · Web", "Planned", 0],
  ];
  rows.forEach(([name, kind, state, percent], i) => {
    const y = 494 + i * 70;
    box(inset, y, inner, 1, "#354043");
    text(name, inset, y + 29, 18, white, 600, "left", status - inset - 12);
    text(kind, inset, y + 51, 14, muted, 500, "left", status - inset - 12);
    box(status, y + 31, 9, 9, percent ? mint : muted, 5);
    text(state, status + 16, y + 41, 15, white, 500, "left", bar - status - 25);
    box(bar, y + 32, track, 7, "#3a4448", 4);
    if (percent) box(bar, y + 32, track * percent / 100, 7, mint, 4);
    text(percent + "%", right, y + 41, 15, white, 550, "right", 40);
  });
}

function designLibrary({ box, text, photo, pill }) {
  text("Design library", inset, 220, 32, ink, 600);
  text("Colors, materials and project references.", inset, 250, 16, "#525968");
  const colors = [["Indigo", "#4a46e6"], ["Mango", "#ffa546"], ["Sage", "#9bb99e"]];
  colors.forEach(([name, color], i) => {
    const x = inset + i * 123;
    box(x, 276, 112, 52, color, 10);
    text(name, x, 353, 17, ink, 600);
    text(color.toUpperCase(), x, 374, 14, "#525968");
  });
  text("Collections", inset, 421, 23, ink, 600);
  pill("All", right - 62, 395, 62, 34, "#e9ebef", ink);
  const items = [
    ["Form Studio", "Motion · Interaction", [0, 437, 191, 135]],
    ["Material Maps", "Research · Visual", [212, 437, 190, 135]],
    ["Moss Library", "Environment · Asset", [0, 650, 191, 130]],
    ["Surface Lab", "Material · Tooling", [212, 650, 190, 130]],
  ];
  items.forEach(([name, kind, source], i) => {
    const x = inset + i % 2 * 186;
    const y = 443 + Math.floor(i / 2) * 174;
    photo(source, x, y, 172, 105, 10);
    text(name, x, y + 129, 18, ink, 600);
    text(kind, x, y + 149, 14, "#525968");
  });
}

function caseStudy(ui) {
  const { box, text, photo, pill } = ui;
  header(ui, "#dbcef6", ink, ink, ["Case studies", "Work", "Process", "About"]);
  text("CASE STUDY  /  01", inset, 154, 14, ink, 650);
  text("Kinetic Pavilion", inset, 209, 41, ink, 600);
  text("An architectural installation that turns motion", inset, 245, 17, ink);
  text("and light into a shifting spatial experience.", inset, 269, 17, ink);
  photo([0, 247, 402, 345], inset, 295, inner, 304);
  text("Spatial · Web", inset, 638, 16, ink, 600);
  text("12 weeks", 169, 638, 16, ink);
  text("3 collaborators", right, 638, 16, ink, 500, "right", 121);
  box(inset, 662, inner, 1, "#afa2cb");
  text("OUTCOME", inset, 699, 14, ink, 650);
  text("The pavilion responds to visitors in real time.", inset, 731, 17, ink);
  text("Average dwell time increased by 40%.", inset, 756, 17, ink);
  pill("View project", inset, 788, 154, 48, ink, white);
  text("Process video", 213, 818, 17, ink, 600);
}

function analytics(ui) {
  const { box, text, pill, photo } = ui;
  header(ui, "#0d172b", white, lime, ["Overview", "Metrics", "Reports", "Experiments"]);
  text("Project analytics", inset, 175, 29, white, 600, "left", 236);
  pill("Last 30 days", 272, 145, 108, 38, "#23314b", white);
  text("Usage and engagement across active projects.", inset, 209, 16, muted);
  const metrics = [["24.6K", "Users", "+8%"], ["5.4%", "Conversion", "+1.9 pp"], ["3m", "Avg. time", "+11%"]];
  metrics.forEach(([value, label, change], i) => {
    const x = inset + 123 * i;
    box(x, 238, 112, 122, i ? "#1c2941" : lime, 14);
    text(label, x + 13, 270, 15, i ? muted : ink);
    text(value, x + 13, 308, 26, i ? white : ink, 600);
    text(change, x + 13, 339, 16, i ? lime : ink, 600);
  });
  text("Visits over time", inset, 405, 21, white, 600);
  text("This period", right, 405, 15, lime, 500, "right", 100);
  photo([0, 414, 402, 149], inset, 427, inner, 133, 8);
  ["Jan 1", "Jan 8", "Jan 15", "Jan 22", "Jan 29"].forEach((label, i) =>
    text(label, 44 + i * 78, 585, 14, muted, 500, "center", 54));
  text("Top projects", inset, 641, 22, white, 600);
  ["Kinetic Pavilion", "Light Atlas", "Moss Library"].forEach((name, i) => {
    const y = 663 + i * 58;
    box(inset, y, inner, 1, "#293850");
    text(name, inset, y + 35, 17, white);
    photo([193, 675 + i * 61, 86, 36], 186, y + 11, 86, 36, 0);
    pill(["+14%", "+9%", "+21%"][i], 295, y + 13, 72, 32, "#24352d", lime);
  });
}

export function renderPhoneScreen(name, image) {
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return image;
  ctx.scale(canvas.width / width, canvas.height / height);
  const ui = drawing(ctx, image);
  if (name === "screen-loop-a") caseStudy(ui);
  else if (name === "screen-loop-b") analytics(ui);
  else workspace(ui, name === "screen-library");
  return canvas;
}
