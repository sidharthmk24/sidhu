// Bake the portrait into six layers so scrolling only moves the canvases.
export async function paintPortrait(photo: HTMLImageElement, cloud: HTMLElement, signal: AbortSignal) {
  await photo.decode();
  if (signal.aborted) return;

  const height = Math.min(1440, Math.round(window.innerHeight * Math.min(2, devicePixelRatio)));
  const width = Math.round(height * photo.naturalWidth / photo.naturalHeight);
  const seam = Math.round(width / 2);
  const plate = document.createElement("canvas");
  plate.width = width - seam;
  plate.height = height;
  const ctx = plate.getContext("2d");
  if (!ctx) return;
  ctx.drawImage(photo, -seam, 0, width, height);
  const color = ctx.getImageData(0, 0, plate.width, height).data;
  const layers = Array.from({ length: 6 }, () => {
    const canvas = document.createElement("canvas");
    canvas.width = plate.width;
    canvas.height = height;
    return canvas.getContext("2d")!;
  });
  let seed = 47;
  const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  const size = Math.max(1.1, height / 750);
  const dark = document.documentElement.dataset.theme === "dark";
  for (let y = 0; y < height; y++) {
    // Follow the actual transparent silhouette, including gaps between curls.
    // Keep the eyes and nose sharp while scattering the outside edges.
    const vertical = (y / height - .54) / .6;
    for (let x = 0; x < plate.width; x++) {
      const i = (y * plate.width + x) * 4;
      const alpha = color[i + 3] / 255;
      if (!alpha) continue;
      const z = Math.max(.61, 1 - .28 * vertical ** 2 - .23 * (x / (.3 * height)) ** 2);
      const light = (color[i] * .3 + color[i + 1] * .6 + color[i + 2] * .1) / 255;
      const ink = dark ? Math.min(1, light * 1.6) ** 1.5 : (1 - light) ** 2;
      if (random() > alpha * (.05 + ink * .98) / size ** 1.35) continue;
      const spread = Math.min(x * .8, (1 - z) ** 2 * width * .35 + size * 2);
      const layer = layers[Math.min(5, Math.floor((1 - z) * 14))];
      layer.fillStyle = dark
        ? ink > .6 ? "#ffce99" : ink > .25 ? "#f8925e" : "#bc5020"
        : ink > .48 ? "#311709" : ink > .22 ? "#873c16" : "#c46933";
      const r = size * (.6 + random() * .95);
      layer.fillRect(x + (random() - .5) * spread, y + (random() - .5) * spread, r, r);
    }
  }
  cloud.replaceChildren(...layers.map(layer => layer.canvas));
  cloud.classList.add("is-painted");
}
