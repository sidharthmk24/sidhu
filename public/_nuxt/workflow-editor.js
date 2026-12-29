import { ease, mountEditor } from "./process-preview.js";

// Each sample follows the corresponding question in the Studio chat.
const samples = [
  {
    name: "lamps.ts",
    source: `export type Lamp = {
  name: string
  room: string
  width: number
  lumens: number
}

export function byRoom(
  lamps: Lamp[], room: string
) {
  return lamps.filter(l => l.room === room)
}`,
  },
  {
    name: "Compare.tsx",
    source: `import type { Lamp } from "./lamps"

type Props = { pair: [Lamp, Lamp] }

export function Compare({ pair }: Props) {
  return <div className="compare">
    {pair.map(lamp => <article key={lamp.name}>
      <header>{lamp.name}</header>
      {lamp.width} cm · {lamp.lumens} lm
    </article>)}
  </div>
}`,
  },
  {
    name: "layout.css",
    source: `.compare {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

@media (width < 640px) {
  .compare header {
    position: sticky;
    top: 0;
  }
}`,
  },
  {
    name: "focus.spec.ts",
    source: `import { test, expect }
  from "@playwright/test"

test("Tab to Compare", async ({ page }) => {
  await page.goto("/lamps")
  await page.getByLabel("Room").focus()
  await page.keyboard.press("Tab")

  const compare = page.getByText("Compare")
  await expect(compare).toBeFocused()
})`,
  },
];

// The image wall shrinks into the editor. Drop the old screenshot textures
// immediately, keeping just the incoming cards during the crossfade.
export const wallEnd = 0.2;

export function fadeWorkflowWall(cards, progress) {
  const opacity = 1 - ease(progress, 0.06, wallEnd);
  return cards.filter(card => card.picture < 9).map(card => ({
    ...card, shows: (card.shows ?? 1) * opacity,
  }));
}

export function createWorkflowEditor() {
  let view;
  return (host, rect, progress, turns, reduced, exit) => {
    if (!host) return;
    const enter = ease(progress, 0.105, wallEnd);
    host.style.opacity = enter * (1 - ease(exit, 0.55, 1));
    if (!enter || exit >= 1) return;

    view ??= mountEditor(host, samples, "studio / lighting");
    host.style.left = rect.left + "px";
    host.style.top = rect.top + "px";
    host.style.width = rect.width + "px";
    host.style.transform = reduced ? "" : `scale(${0.94 + 0.06 * enter + 0.23 * exit})`;

    // Advance the tab when a question is sent, then finish typing as the
    // corresponding answer settles. No timers, including on reverse scroll.
    const active = Math.max(0, turns.findLastIndex(turn => progress >= turn.sends[0]));
    const start = active ? turns[active].sends[0] : turns[0].types[0];
    const end = turns[active + 1]?.sends[0] ?? 1;
    const step = active + Math.max(0, progress - start) / (end - start);
    view.render(step, reduced, index => {
      const turn = turns[index];
      const from = index ? turn.sends[0] : turn.types[0];
      const finish = index ? turn.changes[1] : turn.replies[1];
      return 0.28 + 0.72 * ease(progress, from, finish);
    });
  };
}
