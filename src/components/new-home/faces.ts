import { HEADS, characterSvg, type Box } from "./characters";

type Face = { el: HTMLElement; box: Box; pupils: SVGCircleElement[] };
type Life = { signal: AbortSignal; still: boolean; onLeave: (run: () => void) => void };

/** Eyes that follow the pointer, and blinking. Every page with a character uses this one. */
export function wakeFaces({ signal, still, onLeave }: Life) {
  const faces = new Map<HTMLElement, Face>();
  const meet = (el: HTMLElement, box: Box) => faces.set(el, { el, box, pupils: [...el.querySelectorAll<SVGCircleElement>(".pu")] });
  const draw = (el: HTMLElement, who: number, box: Box) => {
    el.innerHTML = characterSvg(who, box);
    meet(el, box);
  };

  let eyesOn: [number, number] | null = null;
  const gaze = () => {
    if (!eyesOn) return;
    const [px, py] = eyesOn;
    faces.forEach(({ el, box, pupils }) => {
      const r = el.firstElementChild?.getBoundingClientRect();
      if (!r?.width) return;
      const k = Math.min(r.width / box[2], r.height / box[3]);
      const left = r.left + (r.width - box[2] * k) / 2 - box[0] * k;
      const top = r.bottom - box[3] * k - box[1] * k;
      pupils.forEach((p) => {
        const x = Number(p.dataset.x);
        const y = Number(p.dataset.y);
        const dx = px - left - x * k;
        const dy = py - top - y * k;
        const far = Math.hypot(dx, dy) || 1;
        const move = Math.min(1, far / 60) * Number(p.dataset.m);
        p.setAttribute("cx", String(x + (dx / far) * move));
        p.setAttribute("cy", String(y + (dy / far) * move));
      });
    });
  };
  const lookAt = (x: number, y: number) => ((eyesOn = [x, y]), gaze());

  let waiting = 0;
  const follow = (e: PointerEvent) => {
    eyesOn = [e.clientX, e.clientY];
    waiting ||= requestAnimationFrame(() => ((waiting = 0), gaze()));
  };
  window.addEventListener("pointermove", follow, { signal, passive: true });
  window.addEventListener("pointerdown", follow, { signal, passive: true });
  onLeave(() => cancelAnimationFrame(waiting));

  if (!still) {
    // One face on a page would blink every second, so it takes its time.
    let turn = 0;
    const t = setInterval(() => {
      const list = [...faces.keys()];
      if (!list.length || (list.length === 1 && turn++ % 3)) return;
      const el = list[Math.floor(Math.random() * list.length)];
      el.classList.add("shut");
      setTimeout(() => el.classList.remove("shut"), 130);
    }, 1100);
    onLeave(() => clearInterval(t));
  }
  return { faces, meet, draw, lookAt };
}

export type Faces = ReturnType<typeof wakeFaces>;

/** Pressing a character sends it down and the next one up. */
export function takeTurns(who: HTMLElement, start: number, { draw }: Pick<Faces, "draw">, { signal, still, later }: Omit<Life, "onLeave"> & { later: (run: () => void, ms: number) => void }) {
  let head = start;
  who.addEventListener(
    "click",
    () => {
      head = (head + 1) % HEADS.length;
      const next = () => draw(who, ...HEADS[head]);
      if (still) return next();
      who.classList.add("swap");
      later(() => {
        next();
        who.getBoundingClientRect();
        who.classList.remove("swap");
      }, 140);
    },
    { signal },
  );
}

/** A pat: the eyes close and the head wags. */
export function pat(el: HTMLElement, signal: AbortSignal, then?: () => void) {
  let calm: ReturnType<typeof setTimeout>;
  el.addEventListener(
    "click",
    () => {
      el.classList.remove("happy");
      el.getBoundingClientRect();
      el.classList.add("happy");
      clearTimeout(calm);
      calm = setTimeout(() => el.classList.remove("happy"), 900);
      then?.();
    },
    { signal },
  );
}
