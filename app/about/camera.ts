const mix = (from: number, to: number, t: number) => from + (to - from) * t;
function ease(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

export function runCamera(root: HTMLElement, cloud: HTMLElement) {
  const get = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const opening = get(".opening-stage");
  const chair = get(".seated");
  const title = get("h1");
  const cue = get(".watch");
  const mask = get(".photo-window");
  const portrait = get(".portrait");
  const copy = get(".about-copy");
  const contact = get(".about-contact");
  const eyes = get(".eyes");
  // Midpoints and pupil spacing in the two source images, in pixels.
  const seatedEyes = { x: 710 / 1254, y: 217 / 1254, gap: 84 / 1254 };
  const closeEyes = { x: 844, y: 465, gap: 196 };
  chair.style.transformOrigin = `${seatedEyes.x * 100}% ${seatedEyes.y * 100}%`;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-aspect-ratio: 1/1), (max-width: 720px)");
  let frame = 0;

  function draw() {
    frame = 0;
    const w = root.clientWidth;
    const h = window.innerHeight;
    const y = window.scrollY;
    const end = copy.offsetTop;
    const contactTop = contact.offsetTop;
    const target = eyes.getBoundingClientRect();
    const cw = chair.offsetWidth;
    const ch = chair.offsetHeight;
    const originX = chair.offsetLeft + (seatedEyes.x - .5) * cw;
    const originY = chair.offsetTop + (seatedEyes.y - .5) * ch;
    const mobile = narrow.matches;
    const reduced = motion.matches;
    const zoom = ease(y / end);
    const reveal = ease((zoom - .45) / .24);
    const close = ease(1 - (contactTop - y) / (h * .85));
    const hold = ease((y - end) / h);
    const amount = reduced ? 0 : 1;

    const baseH = mobile ? Math.min(h * .50, w * 1.14) : Math.max(h * .97, w * .50);
    const split = mix(w * .535, w * (mobile ? .50 : .402), zoom);
    const fullH = baseH * (1 + amount * hold * .055);
    // Keep the crown in frame as the portrait gets closer.
    const eyeLevel = fullH * closeEyes.y / portrait.offsetHeight + (mobile ? 72 : h * .03);
    const photoH = mix(fullH, target.width * 1.11, close);
    const portraitScale = photoH / portrait.offsetHeight;
    // Align both sets of eyes before dissolving between the illustrations.
    const approach = ease(zoom / .58) * amount;
    const dx = (split - originX) * approach;
    const dy = (eyeLevel - originY) * approach;
    const scale = mix(1, portraitScale * closeEyes.gap / (cw * seatedEyes.gap), approach);
    const blur = amount * 6 * Math.sin(reveal * Math.PI);
    opening.style.opacity = String(1 - reveal);
    opening.style.visibility = reveal === 1 ? "hidden" : "visible";
    opening.inert = zoom > .24;
    chair.style.transform = `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(${scale})`;
    opening.style.filter = mask.style.filter = blur > .01 ? `blur(${blur}px)` : "none";
    title.style.transform = `scale(${1 + zoom * .7 * amount})`;
    title.style.opacity = cue.style.opacity = String(1 - ease(zoom * 5));
    mask.style.opacity = String(reveal);
    mask.style.visibility = reveal === 0 ? "hidden" : "visible";
    copy.style.opacity = String(1 - ease(close * 2));
    contact.style.opacity = String(ease((close - .26) / .65));
    if (!reveal) return;

    // The last keyframe uses the real in-flow frame so the eyes scroll away with it.
    const x = mix(split, target.left + target.width / 2, close);
    const eyeY = mix(eyeLevel, target.top + target.height / 2, close);
    portrait.style.transform = `translate3d(${x - closeEyes.x * portraitScale}px,${eyeY - closeEyes.y * portraitScale}px,0) scale(${portraitScale})`;
    const right = mix(0, w - target.right, close);
    const left = mix(0, target.left, close);
    const top = mix(0, target.top, close);
    const bottom = mix(0, h - target.bottom, close);
    mask.style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px)`;
    mask.style.setProperty("--fade", String(1 - close));
    for (let i = 0; i < cloud.children.length; i++) {
      const layer = cloud.children[i] as HTMLCanvasElement;
      const drift = amount * i * ((1 - zoom) * 20 + hold * 1.25 - close * 1.25);
      layer.style.transform = `translate(${drift}px,${drift * (i % 2 ? 1 : -1)}px)`;
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  const observer = new ResizeObserver(schedule);
  observer.observe(root);
  observer.observe(eyes);
  const mutation = new MutationObserver(schedule);
  mutation.observe(cloud, { childList: true });
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  motion.addEventListener("change", schedule);
  draw();
  return () => {
    observer.disconnect();
    mutation.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    motion.removeEventListener("change", schedule);
  };
}
