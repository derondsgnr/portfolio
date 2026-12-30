import { CHARACTERS, DOG, HEADS, characterSvg, type Box } from "./characters";
import { LAKE, lakeAt } from "./content";
import { addMotion } from "./motion";

export type Stage = {
  root: HTMLElement;
  /** True when the visitor asked for less movement. */
  still: boolean;
  /** Ends every listener when the page is left. */
  signal: AbortSignal;
  later: (run: () => void, ms: number) => void;
  onLeave: (run: () => void) => void;
  one: <T extends Element = HTMLElement>(selector: string) => T;
  all: <T extends Element = HTMLElement>(selector: string) => T[];
  lookAt: (x: number, y: number) => void;
};

export const SPRING = "cubic-bezier(.3,1.4,.5,1)";
const DRAWER = "cubic-bezier(.32,.72,0,1)";

const press = (list: Element[], on: Element) => list.forEach((b) => b.setAttribute("aria-pressed", String(b === on)));
const frame = (run: FrameRequestCallback) => requestAnimationFrame(run);

export function bringToLife(root: HTMLElement) {
  const leave = new AbortController();
  const { signal } = leave;
  const undo: (() => void)[] = [];
  const stage: Stage = {
    root,
    signal,
    still: matchMedia("(prefers-reduced-motion: reduce)").matches,
    onLeave: (run) => undo.push(run),
    later: (run, ms) => {
      const t = setTimeout(run, ms);
      undo.push(() => clearTimeout(t));
    },
    one: <T extends Element = HTMLElement>(s: string) => {
      const el = root.querySelector<T>(s);
      if (!el) throw new Error(`New home: ${s} is missing`);
      return el;
    },
    all: <T extends Element = HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)],
    lookAt: () => {},
  };

  sky(stage);
  const draw = characters(stage);
  hero(stage, draw);
  slides(stage);
  gallery(stage);
  kit(stage);
  noteFrame(stage);
  coloring(stage);
  sections(stage);
  addMotion(stage);

  return () => {
    leave.abort();
    undo.forEach((run) => run());
  };
}

/** Lagos time, and day or night. Pressing it changes the sky, and the characters sleep. */
export function sky({ root, one, signal, onLeave }: Pick<Stage, "root" | "one" | "signal" | "onLeave">) {
  const now = one(".now");
  const time = one(".time");
  const canSwitch = now instanceof HTMLButtonElement;
  let chosen: boolean | null = null;
  const tick = () => {
    const at = new Date();
    const zone = { timeZone: "Africa/Lagos" };
    const hour = Number(new Intl.DateTimeFormat("en-GB", { ...zone, hour: "2-digit", hourCycle: "h23" }).format(at));
    const day = chosen ?? (hour > 5 && hour < 19);
    now.classList.toggle("sky-day", day);
    now.classList.toggle("sky-night", !day);
    root.classList.toggle("night", !day);
    if (canSwitch) now.setAttribute("aria-label", day ? "Make it night" : "Make it day");
    time.textContent = new Intl.DateTimeFormat("en-US", { ...zone, hour: "numeric", minute: "2-digit" }).format(at).replace("AM", "a.m.").replace("PM", "p.m.");
  };
  if (canSwitch) now.addEventListener("click", () => ((chosen = root.classList.contains("night")), tick()), { signal });
  tick();
  const t = setInterval(tick, 5000);
  onLeave(() => clearInterval(t));
}

type Draw = (el: HTMLElement, who: number, box: Box) => void;
type Face = { el: HTMLElement; box: Box; pupils: SVGCircleElement[] };

/** Eyes that follow the pointer, blinking, the talking row, and the dog joke. */
function characters(stage: Stage): Draw {
  const { root, all, one, still, signal, later, onLeave } = stage;
  const faces = new Map<HTMLElement, Face>();
  const meet = (el: HTMLElement, box: Box) => faces.set(el, { el, box, pupils: [...el.querySelectorAll<SVGCircleElement>(".pu")] });
  const draw: Draw = (el, who, box) => {
    el.innerHTML = characterSvg(who, box);
    meet(el, box);
  };
  const boxOf = (el: HTMLElement) => (el.dataset.vb ?? "").split(" ").map(Number) as unknown as Box;
  all("[data-face]").forEach((el) => meet(el, boxOf(el)));
  meet(one(".who"), HEADS[0][1]);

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
  stage.lookAt = (x, y) => ((eyesOn = [x, y]), gaze());

  let waiting = 0;
  const follow = (e: PointerEvent) => {
    eyesOn = [e.clientX, e.clientY];
    waiting ||= frame(() => ((waiting = 0), gaze()));
  };
  window.addEventListener("pointermove", follow, { signal, passive: true });
  window.addEventListener("pointerdown", follow, { signal, passive: true });
  onLeave(() => cancelAnimationFrame(waiting));

  if (!still) {
    const t = setInterval(() => {
      const list = [...faces.keys()];
      const el = list[Math.floor(Math.random() * list.length)];
      el.classList.add("shut");
      setTimeout(() => el.classList.remove("shut"), 130);
    }, 1100);
    onLeave(() => clearInterval(t));
  }

  const talk = one(".talk");
  const cast = all(".cast button");
  cast.forEach((b) =>
    ["pointerenter", "focus", "click"].forEach((type) =>
      b.addEventListener(
        type,
        () => {
          cast.forEach((o) => o.classList.toggle("on", o === b));
          talk.textContent = CHARACTERS[Number(b.dataset.face)].says;
        },
        { signal },
      ),
    ),
  );

  let dogs = false;
  const everyoneIsADog = () => {
    if (dogs) return;
    dogs = true;
    const before = [...faces.values()].filter((f) => !f.el.classList.contains("pet")).map((f) => ({ ...f, was: f.el.innerHTML }));
    before.forEach((f) => draw(f.el, DOG, [-40, -8, 350, 260]));
    later(() => {
      before.forEach((f) => ((f.el.innerHTML = f.was), meet(f.el, f.box)));
      dogs = false;
    }, 5000);
  };
  const pet = one(".pet");
  let pats = 0;
  let calm: ReturnType<typeof setTimeout>;
  pet.addEventListener(
    "click",
    () => {
      pet.classList.remove("happy");
      pet.getBoundingClientRect();
      pet.classList.add("happy");
      clearTimeout(calm);
      calm = setTimeout(() => pet.classList.remove("happy"), 900);
      if (++pats % 5 === 0) everyoneIsADog();
    },
    { signal },
  );
  let typed = "";
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key.length !== 1 || (e.target instanceof Element && e.target.closest("input,textarea"))) return;
      typed = (typed + e.key.toLowerCase()).slice(-3);
      if (typed === "dog") everyoneIsADog();
    },
    { signal },
  );
  onLeave(() => root.classList.remove("night"));
  return draw;
}

function hero({ one, still, signal, later }: Stage, draw: Draw) {
  const who = one(".who");
  let head = 0;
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

  const mini = one(".mini");
  const drawings = [27, 34, 6, 25, 10, 23, 12];
  let place = 0;
  const color = () => mini.classList.add("lit");
  later(color, still ? 0 : 700);
  mini.addEventListener(
    "click",
    () => {
      place = (place + 1) % drawings.length;
      mini.classList.remove("lit");
      later(
        () => {
          mini.querySelectorAll("i").forEach((i) => (i.style.backgroundPosition = lakeAt(drawings[place])));
          color();
        },
        still ? 0 : 220,
      );
    },
    { signal },
  );
}

/** The small pictures beside a project change the big one. */
function slides({ all, signal }: Stage) {
  all(".case .shots").forEach((row) => {
    const buttons = [...row.querySelectorAll("button")];
    const pictures = [...(row.parentElement?.querySelectorAll<HTMLElement>(".slide") ?? [])];
    const lines = [...(row.closest(".case")?.querySelectorAll<HTMLElement>(".now-showing span") ?? [])];
    buttons.forEach((b, i) =>
      b.addEventListener(
        "click",
        () => {
          press(buttons, b);
          [pictures, lines].forEach((list) =>
            list.forEach((p, n) => {
              p.classList.toggle("on", n === i);
              p.setAttribute("aria-hidden", String(n !== i));
            }),
          );
        },
        { signal },
      ),
    );
  });
}

/** Pictures open inside the gallery itself, and shrink back to where they came from. */
function gallery({ one, all, still, signal }: Stage) {
  const gal = one(".gal");
  const view = one(".look");
  const big = one(".zoomed");
  const picture = one<HTMLImageElement>(".zoomed img");
  const tools = one(".tools");
  const name = one(".tools p");
  const shots = all(".shot");
  const thumb = (i: number) => shots[i].querySelector("img") as HTMLImageElement;
  let at = -1;
  let shutting = false;

  const fit = () => {
    const small = thumb(at);
    const width = gal.clientWidth;
    const room = Math.min(gal.clientHeight, innerHeight - 90) - 52;
    const nw = Number(small.getAttribute("width"));
    const nh = Number(small.getAttribute("height"));
    const k = Math.min(width / nw, room / nh, 1);
    const w = nw * k;
    const h = nh * k;
    const g = gal.getBoundingClientRect();
    const s = shots[at].getBoundingClientRect();
    const top = Math.max(0, Math.min(gal.clientHeight - h - 52, s.top - g.top + s.height / 2 - h / 2));
    const bar = Math.max(w, Math.min(width, 340));
    Object.assign(big.style, { left: `${(width - w) / 2 + 8}px`, top: `${top + 8}px`, width: `${w}px`, height: `${h}px` });
    Object.assign(tools.style, { left: `${(width - bar) / 2 + 8}px`, top: `${top + h + 14}px`, width: `${bar}px` });
  };
  const show = (i: number) => {
    at = (i + shots.length) % shots.length;
    const first = view.classList.contains("gone");
    view.classList.remove("gone");
    fit();
    // The small picture stays behind the large one until the large one has loaded.
    big.style.backgroundImage = `url("${thumb(at).currentSrc || thumb(at).src}")`;
    picture.removeAttribute("src");
    picture.src = shots[at].dataset.full ?? "";
    picture.alt = name.textContent = shots[at].dataset.n ?? "";

    const t = tools.getBoundingClientRect();
    const p = big.getBoundingClientRect();
    const off = t.bottom > innerHeight - 8 ? Math.min(t.bottom - innerHeight + 16, p.top - 72) : p.top < 64 ? p.top - 72 : 0;
    if (off) scrollBy(0, off);
    if (still) return;
    if (!first) return void big.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 200, easing: "ease" });
    view.animate([{ backgroundColor: "rgba(255,255,255,0)" }, { backgroundColor: "#fff" }], { duration: 260 });
    big.animate([from(), { transformOrigin: "0 0", transform: "none" }], { duration: 380, easing: DRAWER });
  };
  const from = () => {
    const a = shots[at].getBoundingClientRect();
    const z = big.getBoundingClientRect();
    return { transformOrigin: "0 0", transform: `translate(${a.left - z.left}px,${a.top - z.top}px) scale(${a.width / z.width})` };
  };
  const hide = () => {
    view.classList.add("gone");
    shots[at].focus({ preventScroll: true });
  };
  const close = () => {
    if (shutting) return;
    if (still) return hide();
    shutting = true;
    tools.style.opacity = "0";
    const fade = view.animate([{ backgroundColor: "#fff" }, { backgroundColor: "rgba(255,255,255,0)" }], { duration: 260, fill: "forwards" });
    const shrink = big.animate([{ transformOrigin: "0 0", transform: "none" }, from()], { duration: 280, easing: DRAWER, fill: "forwards" });
    shrink.onfinish = () => {
      shutting = false;
      hide();
      tools.style.opacity = "";
      fade.cancel();
      shrink.cancel();
    };
  };

  shots.forEach((b, i) => b.addEventListener("click", () => (show(i), one(".shut2").focus({ preventScroll: true })), { signal }));
  big.addEventListener("click", close, { signal });
  one(".shut2").addEventListener("click", close, { signal });
  all(".tools [data-d]").forEach((b) => b.addEventListener("click", () => show(at + Number(b.dataset.d)), { signal }));
  view.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") hide();
      if (e.key === "ArrowRight") show(at + 1);
      if (e.key === "ArrowLeft") show(at - 1);
    },
    { signal },
  );
  window.addEventListener("resize", () => void (view.classList.contains("gone") || fit()), { signal });
}

/** The tiny design system. The chosen color also becomes the page's text selection color. */
function kit({ root, one, all, signal }: Stage) {
  const hues = all(".hues button");
  const corners = all(".corners button");
  const paint = (b: HTMLElement) => {
    const { hue = "", ink = "" } = b.dataset;
    press(hues, b);
    all(".kit .fill").forEach((f) => Object.assign(f.style, { backgroundColor: hue, color: ink }));
    one(".field span").style.boxShadow = `inset 0 0 0 2px ${hue}`;
    root.style.setProperty("--pick", hue);
    root.style.setProperty("--pickink", ink);
  };
  const round = (b: HTMLElement) => {
    const r = Number(b.dataset.r);
    press(corners, b);
    all(".kit .p").forEach((p) => (p.style.borderRadius = `${Math.min(28, r * 1.35)}px`));
    all(".kit .p b, .kit .p span").forEach((p) => (p.style.borderRadius = `${Math.round(r * 0.75)}px`));
    all(".kit .p i").forEach((p) => (p.style.borderRadius = `${Math.min(14, r * 0.5)}px`));
  };
  hues.forEach((b) => b.addEventListener("click", () => paint(b), { signal }));
  corners.forEach((b) => b.addEventListener("click", () => round(b), { signal }));
  paint(hues[0]);
  round(corners[1]);
  root.style.removeProperty("--pick");
  root.style.removeProperty("--pickink");
}

/** The empty frame on the blue wall. Words stay in this browser until the visitor emails them. */
function noteFrame({ one, still, signal }: Stage) {
  const frameEl = one(".frame");
  const ask = one(".ask");
  const write = one(".write");
  const hung = one(".hung");
  const words = one<HTMLTextAreaElement>(".write textarea");
  const name = one<HTMLInputElement>(".write input");
  const error = one(".write .err");
  const show = (el: HTMLElement) => [ask, write, hung].forEach((o) => o.classList.toggle("gone", o !== el));
  const back = () => (show(ask), ask.focus({ preventScroll: true }));

  ["pointerenter", "focusin", "click"].forEach((type) => frameEl.addEventListener(type, () => frameEl.classList.add("straight"), { signal }));
  ask.addEventListener("click", () => (show(write), words.focus({ preventScroll: true })), { signal });
  write.addEventListener("keydown", (e) => void (e.key === "Escape" && back()), { signal });
  write.addEventListener("input", (e) => ((e.target as Element).classList.remove("bad"), (error.textContent = "")), { signal });
  one(".put").addEventListener(
    "click",
    () => {
      const missing = !words.value.trim() ? words : !name.value.trim() ? name : null;
      words.classList.toggle("bad", missing === words);
      name.classList.toggle("bad", missing === name);
      error.textContent = missing === words ? "Write a few words first." : missing === name ? "Add your name." : "";
      if (missing) return missing.focus();
      one(".hung p").textContent = words.value.trim();
      one(".hung footer").textContent = name.value.trim();
      const send = hung.querySelector<HTMLAnchorElement>(".send");
      if (send) send.href = `${send.href.split("?")[0]}?subject=${encodeURIComponent("Words for your wall")}&body=${encodeURIComponent(`${words.value.trim()}\n\n${name.value.trim()}`)}`;
      hung.classList.toggle("few", words.value.trim().length < 50);
      show(hung);
      hung.focus({ preventScroll: true });
      if (!still)
        frameEl.animate([{ transform: "rotate(-2.5deg)" }, { transform: "rotate(1.4deg)" }, { transform: "rotate(-.6deg)" }, { transform: "none" }], {
          duration: 700,
          easing: "ease-out",
        });
    },
    { signal },
  );
  one("button.off").addEventListener("click", () => ((words.value = name.value = ""), back()), { signal });
}

/** Twelve drawings to color in, by dragging over one or pressing it. */
function coloring({ all, one, still, signal, later, onLeave }: Stage) {
  const W = 384;
  const H = 520;
  const hint = one(".hint");
  const cast = one(".cast");
  const sheet = new window.Image();
  const undo: (() => void)[] = [];
  let left = false;
  onLeave(() => ((left = true), undo.forEach((run) => run())));

  sheet.onload = () => {
    if (left) return;
    const sw = sheet.naturalWidth / 8;
    const sh = sheet.naturalHeight / 5;
    let allDone = false;
    const check = () => {
      const every = tiles.every((t) => t.full);
      if (every === allDone) return;
      allDone = every;
      hint.textContent = every ? "You colored all twelve. We should be friends." : "Color one in.";
      if (!every) return;
      cast.classList.add("hop");
      later(() => cast.classList.remove("hop"), 1500);
    };
    const tiles = all(".tile").map((el) => {
      const canvas = document.createElement("canvas");
      const place = Number(el.dataset.k);
      canvas.width = W;
      canvas.height = H;
      el.append(canvas);
      undo.push(() => canvas.remove());
      const g = canvas.getContext("2d") as CanvasRenderingContext2D;
      const seen = new Set<string>();
      let last: [number, number] | null = null;
      const tile = {
        el,
        full: false,
        dab: (x: number, y: number, r: number) => {
          g.save();
          g.beginPath();
          g.arc(x, y, r, 0, 7);
          g.clip();
          g.drawImage(sheet, (place % 8) * sw, Math.floor(place / 8) * sh, sw, sh, 0, 0, W, H);
          g.restore();
        },
        mark: (full: boolean) => {
          tile.full = full;
          el.setAttribute("aria-pressed", String(full));
        },
      };
      const fill = (x: number, y: number) => {
        tile.mark(true);
        check();
        if (still) return tile.dab(W / 2, H / 2, 700);
        const start = performance.now();
        const go = (now: number) => {
          const p = Math.min(1, Math.max(0, now - start) / 480);
          tile.dab(x, y, 40 + 640 * p * p);
          if (p < 1 && tile.full) frame(go);
        };
        frame(go);
      };
      const point = (e: MouseEvent): [number, number] => {
        const r = el.getBoundingClientRect();
        return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
      };
      el.addEventListener("pointerleave", () => (last = null), { signal });
      el.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType === "touch" || tile.full) return;
          const [x, y] = point(e);
          const [lx, ly] = last ?? [x, y];
          const steps = Math.max(1, Math.ceil(Math.hypot(x - lx, y - ly) / 24));
          for (let i = 1; i <= steps; i++) {
            const a = lx + ((x - lx) * i) / steps;
            const b = ly + ((y - ly) * i) / steps;
            tile.dab(a, b, 62);
            seen.add(`${Math.floor(a / 64)},${Math.floor(b / 65)}`);
          }
          last = [x, y];
          if (seen.size > 26) fill(x, y);
        },
        { signal },
      );
      el.addEventListener(
        "click",
        (e) => {
          if (!tile.full) return fill(...(e.detail ? point(e) : ([W / 2, H / 2] as [number, number])));
          tile.mark(false);
          seen.clear();
          g.clearRect(0, 0, W, H);
          check();
        },
        { signal },
      );
      tile.mark(false);
      if (el.dataset.done) {
        tile.dab(W / 2, H / 2, 700);
        tile.mark(true);
      }
      return tile;
    });

    // The first drawing starts coloring itself, to show what these are for.
    const sample = tiles[0];
    if (still) {
      sample.dab(W / 2, H / 2, 700);
      sample.mark(true);
      return;
    }
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        const start = performance.now();
        const go = (now: number) => {
          if (sample.full) return;
          const p = Math.min(1, Math.max(0, now - start) / 1500);
          sample.dab(192 + 170 * Math.sin(p * 17), 20 + 400 * p, 58);
          if (p < 1) frame(go);
        };
        frame(go);
      },
      { threshold: 0.6 },
    );
    watch.observe(sample.el);
    undo.push(() => watch.disconnect());
  };
  // Both sheets are large, so they load a little before you reach them.
  const near = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      all(".tile").forEach((el) => (el.style.backgroundImage = `url(${LAKE.lines})`));
      sheet.src = LAKE.color;
    },
    { rootMargin: "1600px 0px" },
  );
  near.observe(one(".tiles"));
  onLeave(() => near.disconnect());
}

/** Smooth jumps, the underline for the section you are in, and the name joining the bar. */
function sections({ root, one, all, still, signal }: Stage) {
  root.addEventListener(
    "click",
    (e) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      const to = link.getAttribute("href") === "#top" ? root : root.querySelector(link.getAttribute("href") ?? "");
      to?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
    },
    { signal },
  );
  const bar = one(".bar");
  const photo = one(".id");
  const links = all<HTMLAnchorElement>(".bar nav a");
  const spots = links.map((a) => one(a.getAttribute("href") ?? ""));
  const spy = () => {
    if (still) bar.classList.toggle("alone", photo.getBoundingClientRect().bottom > 64);
    // Capped, so a very tall screen does not mark a section before you reach it.
    const line = Math.min(innerHeight, 900) * 0.4;
    let here = spots.findLastIndex((s) => s.getBoundingClientRect().top < line);
    if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) here = links.length - 1;
    links.forEach((a, i) => (i === here ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  };
  window.addEventListener("scroll", spy, { signal, passive: true });
  spy();
}
