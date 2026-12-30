import { sky } from "./bring-to-life";
import { SETTLE, clamp, go, sink, stand, thin, up, words } from "./moves";
import { arrive, setOff } from "./travel";

/**
 * Quieter than the home, because people read here. Headings ink in, pictures stand up and phones follow each other.
 * Reading text is never hidden, so nobody waits for a word.
 */
export function bringCaseToLife(root: HTMLElement) {
  const leave = new AbortController();
  const { signal } = leave;
  const undo: (() => void)[] = [];
  const onLeave = (run: () => void) => undo.push(run);
  const all = (s: string) => [...root.querySelectorAll<HTMLElement>(s)];
  const one = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s) as T;
  sky({ root, one, signal, onLeave });
  const end = () => {
    leave.abort();
    undo.forEach((run) => run());
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return end;

  const landed = arrive(one(".cs-cover"));
  if (landed) onLeave(landed);
  setOff(root, ".cs-nextpic", signal);

  const { ink } = words(onLeave);
  const scenes = new Map<Element, () => void>();
  const add = (el: HTMLElement, play: () => void) => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    scenes.set(el, play);
    el.style.opacity = "0";
  };
  all("h2.big").forEach((h) => add(h, () => ink(h)));
  all(".cs-end h2, .cs-quote").forEach((h) => add(h, () => up([h])));
  all(".cs-fig").forEach((f) => {
    const plate = f.querySelector(".cs-plate") as HTMLElement;
    const second = f.parentElement?.classList.contains("cs-pair") && f.previousElementSibling;
    add(f, () => {
      const delay = second && innerWidth > 760 ? 120 : 0;
      plate.style.transformOrigin = "50% 100%";
      stand(plate, delay);
      if (plate.matches(".cs-phones"))
        [...plate.children].forEach((p, i) =>
          go(p, { transform: `translateY(${110 + i * 50}px)` }, { duration: 1000, delay: delay + 160 + i * 90, easing: SETTLE }),
        );
    });
  });

  const watch = new IntersectionObserver((entries) => entries.forEach((e) => (e.isIntersecting || e.boundingClientRect.top < 0) && reveal(e.target)), {
    rootMargin: `0px 0px -${Math.round(Math.min(innerHeight, 900) * 0.12)}px 0px`,
  });
  const reveal = (el: Element) => {
    const play = scenes.get(el);
    if (!play) return;
    scenes.delete(el);
    watch.unobserve(el);
    (el as HTMLElement).style.opacity = "";
    play();
  };
  scenes.forEach((_, el) => watch.observe(el));
  root.addEventListener("focusin", (e) => [...scenes.keys()].forEach((el) => el.contains(e.target as Node) && reveal(el)), { signal });
  onLeave(() => {
    watch.disconnect();
    scenes.forEach((_, el) => ((el as HTMLElement).style.opacity = ""));
  });

  // The next project rises to meet you as you reach it.
  const cover = one(".cs-cover");
  const next = one(".cs-nextpic");
  cover.style.transformOrigin = "50% 100%";
  const bar = one(".bar");
  const title = one("h1");
  const line = one("h1 .cs-line");
  let waiting = 0;
  const write = () => {
    waiting = 0;
    const tall = Math.min(innerHeight, 900);
    const c = cover.getBoundingClientRect().bottom;
    const n = next.getBoundingClientRect().top;
    const gone = thin(title, title.getBoundingClientRect(), bar.offsetHeight);
    line.style.opacity = gone ? (1 - gone * 0.55).toFixed(2) : "";
    sink(cover, c, tall);
    const far = clamp((n - innerHeight * 0.45) / (innerHeight * 0.55));
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    next.style.setProperty("--in", (atEnd ? 0 : far).toFixed(3));
    if (atEnd) [...scenes.keys()].forEach(reveal);
  };
  const wake = () => void (waiting ||= requestAnimationFrame(write));
  window.addEventListener("scroll", wake, { signal, passive: true });
  window.addEventListener("resize", wake, { signal });
  onLeave(() => cancelAnimationFrame(waiting));
  wake();
  return end;
}
