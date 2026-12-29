const posterUrls = Array.from({ length: 9 }, (_, index) => `/coding/${index + 1}.webp`);

export async function loadCodingArtwork(loadTexture, createTextureArray) {
  const results = await Promise.allSettled(posterUrls.map(loadTexture));
  const loaded = results.flatMap((result) => result.status === "fulfilled" ? [result.value] : []);
  try {
    if (loaded.length !== posterUrls.length) return null;
    const atlas = await createTextureArray(loaded);
    if (!atlas) return null;
    if (atlas.layer.size !== loaded.length) {
      atlas.texture.dispose();
      return null;
    }
    return { texture: atlas.texture, count: loaded.length };
  } catch {
    return null;
  } finally {
    for (const asset of loaded) asset.texture.dispose();
  }
}

function easeBetween(value, [start, end]) {
  const progress = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return progress ** 3 * (10 + progress * (-15 + 6 * progress));
}

export function codingArtworkBlend(distortion, nextSection, fadeIn, fadeOut) {
  return easeBetween(distortion, fadeIn) * (1 - easeBetween(nextSection, fadeOut));
}
