// The WebGL clear, card edges and post-processing passes share one vector.
// Read computed colors only on the first frame and after a theme change.
export function createSceneTheme(paper) {
  const root = document.documentElement;
  let previous;
  return () => {
    const theme = root.dataset.theme || "light";
    if (previous === theme) return false;
    const css = getComputedStyle(root);
    const channels = css.getPropertyValue("--bg-rgb").split(",").map(Number);
    if (channels.length !== 3 || !channels.every(Number.isFinite)) return false;
    paper.set(...channels.map(channel => channel / 255));
    previous = theme;
    return true;
  };
}
