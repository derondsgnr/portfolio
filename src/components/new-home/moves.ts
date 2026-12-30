/** The moves every page shares. Each one starts away from its place and ends in it. */
export const OUT = "cubic-bezier(.23,1,.32,1)";
export type Frame = { opacity?: number; transform?: string; clipPath?: string; color?: string; fontWeight?: number };

export const SETTLE = "cubic-bezier(.22,1,.3,1)";
export const clamp = (n: number) => Math.max(0, Math.min(1, n));

export const go = (el: Element, from: Frame, options: KeyframeAnimationOptions = {}) =>
  el.animate([{ ...from }, {}], { duration: 600, easing: OUT, fill: "backwards", ...options });

export const up = (list: Element[], step = 50, delay = 0) =>
  list.forEach((el, i) => go(el, { opacity: 0, transform: "translateY(14px)" }, { duration: 460, delay: delay + i * step }));

/** A picture that was lying down stands up. */
export const stand = (el: Element, delay = 0) => {
  go(el, { transform: "perspective(1600px) translateY(80px) rotateX(-26deg) scale(.93)" }, { duration: 1000, delay, easing: SETTLE });
  go(el, { opacity: 0 }, { duration: 320, delay, easing: "ease" });
};

/** Cards slide out from behind `from` to their own places. */
export const deal = (cards: HTMLElement[], from: Element, delay = 0) => {
  const r = from.getBoundingClientRect();
  cards.forEach((card, i) => {
    const c = card.getBoundingClientRect();
    const x = r.left + r.width / 2 - (c.left + c.width / 2);
    const y = r.top + r.height - c.height * 0.7 - c.top;
    go(
      card,
      { transform: `translate(${x}px,${y}px) rotate(${(i - (cards.length - 1) / 2) * 6}deg)` },
      { duration: 780, delay: delay + i * 65, easing: SETTLE },
    );
    go(card, { opacity: 0 }, { duration: 160, delay: delay + i * 65, easing: "ease" });
  });
};

/** Type thins and fades as it goes under the bar. Starts when the words reach the bar, never while they are being read. */
export const thin = (el: HTMLElement, r: DOMRect, edge: number) => {
  const from = Math.min(edge + 28 + r.height * 0.35, r.top + scrollY - 8);
  const out = clamp((from - r.top) / (from - edge + r.height));
  el.style.fontWeight = out ? String(Math.round((480 - 340 * out) / 10) * 10) : "";
  el.style.color = out ? `rgb(22 21 20 / ${(1 - out * 0.55).toFixed(2)})` : "";
  return out;
};

/** A picture lies back down as its end leaves. Returns how far it has gone. */
export const sink = (el: HTMLElement, bottom: number, tall: number) => {
  const out = clamp((tall * 0.42 - bottom) / (tall * 0.42 - 70));
  el.style.transform = out ? `perspective(1600px) rotateX(${(out * 16).toFixed(2)}deg) scale(${(1 - out * 0.07).toFixed(4)})` : "";
  return out;
};

/** Pictures leave column by column, each at its own speed. */
export const drift = (list: HTMLElement[], columns: number[], gone: number) =>
  list.forEach((el, i) => (el.style.translate = gone ? `0 ${(-[0, 46, 14, 64, 28][columns[i] % 5] * gone * 1.6).toFixed(1)}px` : ""));

export const columnsOf = (list: HTMLElement[]) => {
  const lefts = [...new Set(list.map((s) => s.offsetLeft))].sort((a, b) => a - b);
  return list.map((s) => lefts.indexOf(s.offsetLeft));
};

/** Moves that split a heading or a paragraph into words. `onLeave` puts the plain text back if the page is left early. */
export function words(onLeave: (run: () => void) => void) {
  /** Splits text into words, hands them over to animate, then puts the plain text back. */
  const inWords = (el: Element, animate: (word: HTMLElement, i: number, all: HTMLElement[]) => Animation) => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walk.nextNode()) if ((walk.currentNode as Text).data.trim()) nodes.push(walk.currentNode as Text);
    const undo: (() => void)[] = [];
    const words: HTMLElement[] = [];
    // Split words can wrap differently from plain text, so the resting line breaks are kept while they move.
    const range = document.createRange();
    const breaks = nodes.map((node) => {
      let last: number | null = null;
      return [...node.data.matchAll(/\S+/g)].map((m) => {
        range.setStart(node, m.index ?? 0);
        range.setEnd(node, (m.index ?? 0) + m[0].length);
        const { top, height } = range.getBoundingClientRect();
        const starts = last !== null && top - last > height / 2;
        last = top;
        return starts;
      });
    });
    nodes.forEach((node, n) => {
      let at = 0;
      const holder = document.createElement("span");
      holder.style.whiteSpace = "nowrap";
      node.data.split(/(\s+)/).forEach((part) => {
        if (!part.trim()) return holder.append(part);
        if (breaks[n][at++]) holder.append(document.createElement("br"));
        const word = document.createElement("span");
        word.style.display = "inline-block";
        word.textContent = part;
        words.push(word);
        holder.append(word);
      });
      node.replaceWith(holder);
      undo.push(() => holder.isConnected && holder.replaceWith(node));
    });
    const restore = () => undo.splice(0).forEach((run) => run());
    Promise.all(words.map(animate).map((a) => a.finished)).then(restore, restore);
    onLeave(restore);
  };

  /** Large words come up from behind their own baseline and fill with ink. */
  const ink = (heading: Element) =>
    inWords(heading, (word, i) =>
      word.animate(
        [
          { transform: "translateY(1.02em)", clipPath: "inset(-.2em -.1em 1.02em)", fontWeight: 180 },
          { transform: "none", clipPath: "inset(-.2em -.1em -.3em)" },
        ],
        {
          duration: 900,
          delay: i * 55,
          easing: SETTLE,
          fill: "backwards",
        },
      ),
    );

  return { inWords, ink };
}
