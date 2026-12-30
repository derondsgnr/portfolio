import { sky } from "./bring-to-life";
import { HEADS } from "./characters";
import { pat, takeTurns, wakeFaces } from "./faces";
import { SETTLE, clamp, columnsOf, drift, go, sink, stand, thin, up, words } from "./moves";
import { arriveElsewhere, setOff } from "./travel";

const LANDS = [
  [-30, -11],
  [24, 8],
  [-12, 13],
  [34, -7],
  [16, 10],
  [-26, -12],
];

/**
 * Work, Craft, Now and Page not found move the way the home does: the character is awake, pictures stand up or land,
 * and everything leaves as you scroll past it.
 */
export function bringPageToLife(root: HTMLElement) {
  const leave = new AbortController();
  const { signal } = leave;
  const undo: (() => void)[] = [];
  const onLeave = (run: () => void) => undo.push(run);
  const later = (run: () => void, ms: number) => {
    const t = setTimeout(run, ms);
    onLeave(() => clearTimeout(t));
  };
  const all = (s: string) => [...root.querySelectorAll<HTMLElement>(s)];
  const one = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s) as T;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const end = () => {
    leave.abort();
    undo.forEach((run) => run());
  };
  sky({ root, one, signal, onLeave });
  arriveElsewhere();
  // The loading screen has only the bar.
  const face = one(".pg-face");
  if (!face) return end;

  const faces = wakeFaces({ signal, still, onLeave });
  const head = Number(face.dataset.head);
  faces.meet(face, HEADS[head][1]);
  const lost = face.classList.contains("pet");
  if (lost) pat(face, signal);
  else takeTurns(face, head, faces, { signal, still, later });
  if (still) return end;
  setOff(root, ".wx-pic", signal);
  if (lost) search(one("h1"), one<HTMLElement>(".pg-top ~ .open"), faces.lookAt, later, signal);

  const { ink } = words(onLeave);
  const scenes = new Map<HTMLElement, { hide: HTMLElement[]; play: (turn: number) => void }>();
  const add = (el: HTMLElement | null, hide: HTMLElement[], play: (turn: number) => void) => {
    if (el && el.getBoundingClientRect().top >= innerHeight) scenes.set(el, { hide, play });
  };
  const pictures = all(".wx-pic");
  const pieces = all(".cw-piece");
  all(".wx-row").forEach((row) => {
    const [pic, text] = [...row.children] as HTMLElement[];
    pic.style.transformOrigin = "50% 100%";
    add(row, [pic, text], () => (stand(pic), up([text], 0, 180)));
  });
  // Pieces land on the page like prints.
  pieces.forEach((piece, i) =>
    add(piece, [piece], (turn) => {
      const [x, tilt] = LANDS[i % LANDS.length];
      go(piece, { transform: `translate(${x}px,-54px) rotate(${tilt}deg) scale(1.08)` }, { duration: 760, delay: turn * 90, easing: SETTLE });
      go(piece, { opacity: 0 }, { duration: 200, delay: turn * 90, easing: "ease" });
    }),
  );
  all("[data-in]:not(.cw-piece)").forEach((el) => add(el, [el], (turn) => up([el], 0, turn * 60)));
  const last = one(".pg-end h2");
  const ways = all(".pg-end nav");
  add(last, [last, ...ways], () => (ink(last), ways.forEach((nav, i) => up([...nav.children], 60, 240 + i * 120))));

  const reveal = (el: HTMLElement, turn = 0) => {
    const scene = scenes.get(el);
    if (!scene) return;
    scenes.delete(el);
    watch.unobserve(el);
    scene.hide.forEach((h) => (h.style.opacity = ""));
    scene.play(turn);
  };
  const watch = new IntersectionObserver(
    (entries) => entries.filter((e) => e.isIntersecting || e.boundingClientRect.top < 0).forEach((e, i) => reveal(e.target as HTMLElement, i)),
    { rootMargin: `0px 0px -${Math.round(Math.min(innerHeight, 900) * 0.1)}px 0px` },
  );
  scenes.forEach(({ hide }, el) => {
    hide.forEach((h) => (h.style.opacity = "0"));
    watch.observe(el);
  });
  root.addEventListener("focusin", (e) => [...scenes.keys()].forEach((el) => el.parentElement?.contains(e.target as Node) && reveal(el)), { signal });
  onLeave(() => {
    watch.disconnect();
    scenes.forEach(({ hide }) => hide.forEach((h) => (h.style.opacity = "")));
  });

  // Everything that follows the scroll. Reads first, then writes, once per frame.
  const bar = one(".bar");
  const title = one("h1");
  const grey = one("h1 .cs-line");
  const wall = one(".cw-wall");
  const oneWall = all(".cw-wall").length === 1;
  let columns = columnsOf(pieces);
  let waiting = 0;
  const write = () => {
    waiting = 0;
    const edge = bar.offsetHeight;
    const tall = Math.min(innerHeight, 900);
    const t = title.getBoundingClientRect();
    const f = face.getBoundingClientRect().bottom;
    const bottoms = pictures.map((p) => p.getBoundingClientRect().bottom);
    const w = oneWall ? wall.getBoundingClientRect() : null;
    const out = thin(title, t, edge);
    grey.style.opacity = out ? (1 - out * 0.55).toFixed(2) : "";
    face.classList.toggle("duck", f < edge + 40);
    pictures.forEach((p, i) => sink(p, bottoms[i], tall));
    if (w) drift(pieces, columns, clamp(-(w.top - 60) / Math.max(1, w.height)));
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 40) [...scenes.keys()].forEach((el) => reveal(el));
  };
  const wake = () => void (waiting ||= requestAnimationFrame(write));
  window.addEventListener("scroll", wake, { signal, passive: true });
  window.addEventListener("resize", () => ((columns = columnsOf(pieces)), wake()), { signal });
  onLeave(() => cancelAnimationFrame(waiting));
  wake();
  return end;
}

/** The dog reads along the lines for the missing page, then looks at the way home. Moving the pointer takes over. */
function search(title: HTMLElement, way: HTMLElement | null, lookAt: (x: number, y: number) => void, later: (run: () => void, ms: number) => void, signal: AbortSignal) {
  let busy = false;
  window.addEventListener("pointermove", () => (busy = true), { once: true, signal });
  later(() => {
    const r = title.getBoundingClientRect();
    const start = performance.now();
    const TIME = 2600;
    const step = (now: number) => {
      if (busy || signal.aborted) return;
      const p = (now - start) / TIME;
      if (p < 1) {
        const line = Math.floor(p * 2);
        lookAt(r.left + r.width * (p * 2 - line), r.top + r.height * (line ? 0.95 : 0.1));
        return void requestAnimationFrame(step);
      }
      const w = way?.getBoundingClientRect();
      if (w) lookAt(w.left + w.width / 2, w.top + 60);
    };
    requestAnimationFrame(step);
  }, 1300);
}
