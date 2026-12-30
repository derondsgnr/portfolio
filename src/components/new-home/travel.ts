import { SETTLE } from "./moves";

/**
 * A pressed project picture stays on screen while its page loads, then moves into place as that page's first picture.
 * So opening a project never passes through an empty page.
 */
type Trip = { el: HTMLElement; path: string; timer: ReturnType<typeof setTimeout> };
let trip: Trip | null = null;

const drop = () => {
  if (!trip) return;
  const { el, timer } = trip;
  trip = null;
  clearTimeout(timer);
  el.animate([{}, { opacity: 0 }], { duration: 180, easing: "ease", fill: "forwards" }).finished.then(() => el.remove(), () => el.remove());
};

/** Watches links that hold a picture. `inside` finds the picture's frame. */
export function setOff(root: HTMLElement, inside: string, signal: AbortSignal) {
  root.addEventListener(
    "click",
    (e) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>("a[href]");
      const frame = link?.querySelector<HTMLElement>(inside);
      const picture = frame?.querySelector("img");
      if (!link || !frame || !picture?.naturalWidth || link.target || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const path = new URL(link.href).pathname;
      const r = frame.getBoundingClientRect();
      if (path === location.pathname || r.bottom < 0 || r.top > innerHeight) return;
      drop();
      const el = document.createElement("div");
      const copy = new Image();
      copy.src = picture.currentSrc || picture.src;
      copy.alt = "";
      Object.assign(copy.style, { display: "block", width: "100%", height: "100%", objectFit: "cover" });
      Object.assign(el.style, {
        position: "fixed",
        zIndex: "5",
        left: `${r.left}px`,
        top: `${r.top}px`,
        width: `${r.width}px`,
        height: `${r.height}px`,
        overflow: "hidden",
        borderRadius: getComputedStyle(frame).borderRadius,
        pointerEvents: "none",
      });
      el.setAttribute("aria-hidden", "true");
      el.append(copy);
      document.body.append(el);
      trip = { el, path, timer: setTimeout(drop, 6000) };
      window.addEventListener("popstate", drop, { once: true });
    },
    { signal, capture: true },
  );
}

/** Any page calls this as it opens. A picture meant for another page leaves quietly. */
export const arriveElsewhere = () => void (trip && trip.path !== location.pathname && drop());

export function arrive(cover: HTMLElement) {
  if (!trip || trip.path !== location.pathname) return drop();
  const { el, timer } = trip;
  // Its own entrance would tilt it while it is measured.
  cover.style.animation = "none";
  const to = cover.getBoundingClientRect();
  if (to.top > innerHeight || to.bottom < 0) return drop();
  trip = null;
  clearTimeout(timer);
  cover.style.visibility = "hidden";
  // From here it belongs to the page, so it scrolls with it.
  const at = el.getBoundingClientRect();
  Object.assign(el.style, { position: "absolute", left: `${to.left + scrollX}px`, top: `${to.top + scrollY}px`, width: `${to.width}px`, height: `${to.height}px` });
  const move = el.animate(
    [
      { left: `${at.left + scrollX}px`, top: `${at.top + scrollY}px`, width: `${at.width}px`, height: `${at.height}px` },
      { borderRadius: getComputedStyle(cover).borderRadius },
    ],
    { duration: 640, easing: SETTLE, fill: "forwards" },
  );
  const real = cover.querySelector("img");
  const ready = real ? Promise.race([real.decode().catch(() => {}), new Promise((r) => setTimeout(r, 2500))]) : Promise.resolve();
  const show = () => {
    cover.style.visibility = "";
    el.remove();
  };
  // The small copy stays on top until the sharp one has loaded.
  Promise.all([move.finished, ready]).then(show, show);
  return () => (move.cancel(), show());
}
