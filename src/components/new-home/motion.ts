import { SPRING, type Stage } from "./bring-to-life";
import { SETTLE, clamp, deal, go, stand, up, words } from "./moves";

type Scene = { hide: HTMLElement[]; play: () => void };
/**
 * Entrances play once, as you reach each section, and each fits what the section is.
 * Exits follow the scroll and run backwards when you do. They share one language:
 * type thins, pictures sink back, characters duck.
 * The opening screen is CSS only (motion.css). Whatever is on screen when this runs is left alone.
 */
export function addMotion(stage: Stage) {
  const { root, one, all, still, signal, later, onLeave } = stage;
  const wide = innerWidth > 760;

  const industries = one(".ind");
  const peek = one<HTMLImageElement>(".peek");
  industries.querySelectorAll<HTMLElement>("[data-peek]").forEach((a) => {
    const on = () => {
      if (peek.getAttribute("src") !== a.dataset.peek) peek.src = a.dataset.peek ?? "";
      peek.classList.add("on");
    };
    const off = () => peek.classList.remove("on");
    a.addEventListener("pointerenter", on, { signal });
    a.addEventListener("focus", on, { signal });
    a.addEventListener("pointerleave", off, { signal });
    a.addEventListener("blur", off, { signal });
  });
  if (still) return;

  const { inWords, ink } = words(onLeave);

  const scenes = new Map<Element, Scene>();
  const late = new Set<Element>();
  /** `wait` holds a scene until more of it is showing, so its movement is seen. */
  const add = (watched: Element, hide: Element[], play: () => void, wait = false) => {
    if (watched.getBoundingClientRect().top < innerHeight) return;
    scenes.set(watched, { hide: hide as HTMLElement[], play });
    if (wait) late.add(watched);
  };

  // A small line under a heading waits for the heading.
  const under = (h: Element) => [h.nextElementSibling].filter((n): n is Element => !!n?.matches("p"));
  all("h2.big:not(.first), .hello h2").forEach((h) => add(h, [h, ...under(h)], () => (ink(h), up(under(h), 0, 260))));
  all(".mid, .ind h2, .lk h2").forEach((h) => add(h, [h, ...under(h)], () => up([h, ...under(h)], 70)));

  all(".case:not(.first)").forEach((c, i) => {
    const pic = c.querySelector(".pic") as HTMLElement;
    const cap = c.querySelector(".cap") as HTMLElement;
    const thumbs = [...c.querySelectorAll<HTMLElement>(".thumbs button")];
    const fours = c.closest(".rest") ? all(".fours article") : [];
    const delay = wide && i === 1 ? 130 : 0;
    add(
      c,
      [pic, cap, ...thumbs, ...(wide ? fours : [])],
      () => {
        stand(pic, delay);
        deal(thumbs, pic, delay + 240);
        if (wide) deal(fours, pic, 220);
        up([cap], 0, 180 + delay);
      },
      true,
    );
  });
  if (!wide) all(".fours article").forEach((a, i) => add(a, [a], () => stand(a, (i % 2) * 90)));

  // Visual work starts as one pile and spreads out.
  const gal = one(".gal");
  const shots = all(".shot");
  add(
    gal,
    shots,
    () => {
      const g = gal.getBoundingClientRect();
      const px = g.left + g.width / 2;
      const py = g.top + Math.min(g.height, innerHeight * 0.5) / 2;
      shots.forEach((b, i) => {
        const r = b.getBoundingClientRect();
        const x = px - r.left - r.width / 2;
        const y = Math.max(-520, py - r.top - r.height / 2);
        go(b, { transform: `translate(${x}px,${y}px) rotate(${((i * 37) % 26) - 13}deg) scale(.86)` }, { duration: 1050, delay: 140 + i * 22, easing: SETTLE });
        go(b, { opacity: 0 }, { duration: 220, delay: i * 14, easing: "ease" });
      });
    },
    true,
  );

  // The list is ruled first, then written.
  const rows = all(".ind dl > div");
  add(industries, rows, () =>
    rows.forEach((row, i) => {
      go(row, { clipPath: "inset(0 100% 0 0)" }, { duration: 760, delay: i * 70, easing: SETTLE });
      [...row.children].forEach((c) => go(c, { opacity: 0, transform: "translateX(-18px)" }, { duration: 620, delay: 120 + i * 70 }));
    }),
  );
  if (scenes.has(industries)) rows.forEach((row) => row.style.setProperty("clip-path", "inset(0)"));

  // The alert drops in like a real one, then the AI works out how sure it is.
  const trust = one(".trust");
  const alert = one(".alert");
  add(
    trust,
    [trust],
    () => {
      up([...trust.children[0].children], 60, 120);
      go(one(".demo"), { opacity: 0 }, { duration: 300, easing: "ease" });
      go(alert, { transform: "translateY(-120px) rotate(-5deg)", opacity: 0 }, { duration: 760, delay: 160, easing: SPRING });
      alert.querySelectorAll(".sure i.full").forEach((bar, i) => {
        (bar as HTMLElement).style.transformOrigin = "0 50%";
        go(bar, { transform: "scaleX(0)" }, { duration: 340, delay: 520 + i * 180 });
      });
      up([...alert.querySelectorAll(".acts button")], 70, 760);
    },
    true,
  );

  const system = one(".make");
  const kit = one(".kit");
  const hues = all(".hues button");
  const corners = all(".corners button");
  let touched = false;
  ["pointerdown", "keydown"].forEach((type) => kit.addEventListener(type, () => (touched = true), { signal }));
  add(
    system,
    [system],
    () => {
      up([...system.children[0].children], 60, 120);
      go(kit, { opacity: 0 }, { duration: 300, easing: "ease" });
      all(".parts .p").forEach((p, i) =>
        go(
          p,
          { opacity: 0, transform: `translate(${i % 2 ? 70 : -70}px,${i > 1 ? 44 : -44}px) rotate(${[-6, 5, 5, -7][i]}deg)` },
          { duration: 820, delay: 120 + i * 70, easing: SETTLE },
        ),
      );
      hues.forEach((b, i) => go(b, { transform: "scale(.4)", opacity: 0 }, { duration: 420, delay: 160 + i * 45, easing: SPRING }));
      later(() => void (touched || hues[0].click()), 1050);
      later(() => void (touched || corners[1].click()), 1450);
    },
    true,
  );

  const long = one(".long");
  const short = one(".short");
  const arrow = one<SVGElement>(".paper svg");
  const plan = long.closest("article") as HTMLElement;
  const planWords = [...plan.children].slice(1);
  add(
    plan,
    [long, short, arrow as unknown as HTMLElement, ...planWords],
    () => {
      go(long, { opacity: 0, transform: "translateY(60px)" });
      [...long.children].forEach((l, i) => go(l, { transform: "scaleX(0)" }, { duration: 260, delay: 160 + i * 38 }));
      go(arrow, { clipPath: "inset(0 100% 0 0)" }, { duration: 320, delay: 720 });
      go(short, { opacity: 0, transform: "translateX(-60px)" }, { duration: 520, delay: 860 });
      [...short.children].forEach((b, i) => go(b, { opacity: 0, transform: "translateX(-150px)" }, { duration: 560, delay: 960 + i * 90, easing: SPRING }));
      up(planWords, 50, 200);
    },
    true,
  );
  const web = one("#mimiq");
  const [show, ...webWords] = [...web.children] as HTMLElement[];
  show.style.transformOrigin = "50% 100%";
  add(web, [show, ...webWords], () => (stand(show, wide ? 120 : 0), up(webWords, 50, 480)), true);

  // The green one pops up and reads. Each name turns black as its eyes pass.
  const lead = one(".lead2");
  const eyes = one(".eyes");
  const names = one(".read p");
  add(
    one(".read"),
    [eyes, names, lead],
    () => {
      up([lead], 80);
      if (eyes.firstElementChild) go(eyes.firstElementChild, { transform: "translateY(102%)" }, { duration: 520, delay: 200, easing: SPRING });
      const box = names.getBoundingClientRect();
      const lines = Math.max(1, Math.round((box.height - 14) / 25.5));
      const time = 520 * lines + 500;
      inWords(names, (word) => {
        const r = word.getBoundingClientRect();
        const row = Math.min(lines - 1, Math.floor((r.top - box.top - 10) / 25.5));
        const at = (row + (r.left - box.left) / box.width) / lines;
        return word.animate([{ color: "#c9c6c0" }, { color: "#161514" }], { duration: 380, delay: 620 + at * time, easing: "ease", fill: "backwards" });
      });
      const start = performance.now() + 620;
      let busy = false;
      window.addEventListener("pointermove", () => (busy = true), { once: true, signal });
      const scan = (now: number) => {
        const p = (now - start) / time;
        if (busy || p > 1 || signal.aborted) return;
        if (p > 0) {
          const r = names.getBoundingClientRect();
          const row = Math.floor(p * lines);
          stage.lookAt(r.left + r.width * (p * lines - row), r.top + 26 + row * 25.5);
        }
        requestAnimationFrame(scan);
      };
      requestAnimationFrame(scan);
    },
    true,
  );

  // Window light crosses the wall, and the words appear where it lands.
  const wall = one(".wall");
  const frame = one(".frame");
  const quotes = all(".words blockquote");
  const glow = one(".glow");
  add(
    one(".words"),
    quotes,
    () => {
      const left = wall.getBoundingClientRect().left;
      const SWEEP = 1150;
      glow.animate(
        [
          { translate: `${-(glow.offsetLeft + 360)}px 0`, opacity: 0.9 },
          { translate: "0 0", opacity: getComputedStyle(glow).opacity },
        ],
        { duration: SWEEP, easing: "cubic-bezier(.45,.05,.3,1)", fill: "backwards" },
      );
      quotes.forEach((q) => {
        const lit = (word: Element, extra = 0) => {
          const x = (word.getBoundingClientRect().left - left) / Math.max(1, glow.offsetLeft + 160);
          return word.animate(
            [
              { opacity: 0, color: "#fff" },
              { opacity: 1, color: "#fff", offset: 0.35 },
              { opacity: 1, color: "#12224a" },
            ],
            {
              duration: 560,
              delay: 80 + x * SWEEP * 0.5 + extra,
              easing: "ease",
              fill: "backwards",
            },
          );
        };
        inWords(q.querySelector("p") as Element, (word) => lit(word));
        go(q.querySelector("footer") as Element, { opacity: 0 }, { duration: 420, delay: 620, easing: "ease" });
      });
    },
    true,
  );
  add(frame, [frame], () =>
    frame.animate(
      [
        { opacity: 0, transform: "translateY(-46px) rotate(4deg)" },
        { opacity: 1, transform: "rotate(7deg)", offset: 0.22 },
        { transform: "rotate(-7deg)", offset: 0.5 },
        { transform: "rotate(1.6deg)", offset: 0.76 },
        { opacity: 1, transform: frame.classList.contains("straight") ? "none" : "rotate(-1.8deg)" },
      ],
      { duration: 1300, easing: "ease-in-out", fill: "backwards" },
    ),
  );

  // Drawings land on the table like sheets of paper.
  all(".tile").forEach((t, i) =>
    add(t, [t], () => {
      const delay = [0, 150, 60, 240, 110, 200][i % (wide ? 6 : 3)];
      go(
        t,
        { transform: `translate(${[-30, 24, -12, 34, 16, -26][i % 6]}px,-54px) rotate(${[-11, 8, 13, -7, 10, -12][i % 6]}deg) scale(1.14)` },
        { duration: 720, delay, easing: SETTLE },
      );
      go(t, { opacity: 0 }, { duration: 200, delay, easing: "ease" });
    }),
  );

  const cast = all(".cast button");
  add(one(".hello nav"), [one(".hello nav")], () => up([...one(".hello nav").children], 60, 240));
  add(
    one(".cast"),
    cast,
    () =>
      cast.forEach((b, i) => {
        b.style.transformOrigin = "50% 100%";
        b.animate(
          [
            { transform: "translateY(105%) scale(1,1)", easing: "cubic-bezier(.2,.8,.4,1)" },
            { transform: "translateY(-6%) scale(.96,1.05)", offset: 0.5, easing: "cubic-bezier(.5,0,.8,.5)" },
            { transform: "translateY(0) scale(1.05,.93)", offset: 0.74, easing: "ease-out" },
            { transform: "none" },
          ],
          { duration: 720, delay: [260, 90, 0, 170, 340][i], fill: "backwards" },
        );
      }),
    true,
  );

  const reveal = (el: Element) => {
    const scene = scenes.get(el);
    if (!scene) return;
    scenes.delete(el);
    watchers.forEach((w) => w.unobserve(el));
    scene.hide.forEach((h) => (h.style.opacity = ""));
    scene.play();
  };
  const tall = Math.min(innerHeight, 900);
  const watchers = [0.1, 0.24].map(
    (part) =>
      new IntersectionObserver((entries) => entries.forEach((e) => (e.isIntersecting || e.boundingClientRect.top < 0) && reveal(e.target)), {
        rootMargin: `0px 0px -${Math.round(tall * part)}px 0px`,
      }),
  );
  scenes.forEach((scene, el) => {
    scene.hide.forEach((h) => (h.style.opacity = "0"));
    watchers[late.has(el) ? 1 : 0].observe(el);
  });
  // The end of the page can be too short to pass the line, so reaching the bottom plays what is left.
  const end = () => {
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 40) [...scenes.keys()].forEach(reveal);
  };
  root.addEventListener("focusin", (e) => [...scenes.keys()].forEach((el) => el.contains(e.target as Node) && reveal(el)), { signal });
  onLeave(() => {
    watchers.forEach((w) => w.disconnect());
    scenes.forEach((scene) => scene.hide.forEach((h) => (h.style.opacity = "")));
  });

  if (scenes.has(system)) {
    hues[4].click();
    corners[0].click();
    root.style.removeProperty("--pick");
    root.style.removeProperty("--pickink");
  }

  leaving(stage, { wall, frame, gal, shots, end });

  // Everyone stands up again when you point at "multitudes".
  const many = one(".many");
  many.addEventListener(
    "pointerenter",
    () => {
      if (performance.now() < 3200 || many.dataset.up) return;
      many.dataset.up = "1";
      many.classList.toggle("again");
      later(() => delete many.dataset.up, 2100);
    },
    { signal },
  );
}

/** Everything that follows the scroll. Reads first, then writes, once per frame. */
function leaving(
  { one, all, signal, later, onLeave }: Stage,
  { wall, frame, gal, shots, end }: { wall: HTMLElement; frame: HTMLElement; gal: HTMLElement; shots: HTMLElement[]; end: () => void },
) {
  const bar = one(".bar");
  const photo = one(".face0");
  const docked = one(".me img");
  const perch = one(".first .perch");
  const blue = one(".first .face");
  const type = all("h1, h2.big");
  const pictures = all(".case .stage, .kit, .demo, .show");
  const heads = all(".intro .who, .intro .bit");
  pictures.forEach((p) => (p.style.transformOrigin = "50% 100%"));

  // Which column each picture sits in, so columns can leave at their own speed.
  let columns: number[] = [];
  const measure = () => {
    const lefts = [...new Set(shots.map((s) => s.offsetLeft))].sort((a, b) => a - b);
    columns = shots.map((s) => lefts.indexOf(s.offsetLeft));
  };
  measure();

  let ready = false;
  let lastY = scrollY;
  let push = 0;
  let sway = 0;
  let speed = 0;
  let running = 0;

  const write = () => {
    const edge = bar.offsetHeight;
    const tall = Math.min(innerHeight, 900);
    const side = innerWidth > 760 ? 40 : 20;
    const w = wall.getBoundingClientRect();
    const top = perch.getBoundingClientRect().top;
    const p0 = (photo.parentElement as HTMLElement).getBoundingClientRect();
    const d = docked.getBoundingClientRect();
    const small = docked.offsetWidth;
    const photoTop = p0.top + (p0.height - 48) / 2;
    const g = gal.getBoundingClientRect();
    const typeAt = type.map((t) => t.getBoundingClientRect());
    const picsAt = pictures.map((p) => p.getBoundingClientRect().bottom);
    const headsAt = heads.map((h) => h.getBoundingClientRect().bottom);

    // The photo shrinks on its way up and lands exactly where the bar keeps it.
    const dock = clamp((photoTop - d.top) / Math.min(100, photoTop + scrollY - d.top));
    photo.style.transform = dock < 1 ? `scale(${(small + (48 - small) * dock) / 48})` : "";
    bar.classList.toggle("alone", photoTop > d.top);

    type.forEach((t, i) => {
      // Starts as the heading reaches the bar, never while it is being read.
      const from = Math.min(edge + 28 + typeAt[i].height * 0.35, typeAt[i].top + scrollY - 8);
      const out = clamp((from - typeAt[i].top) / (from - edge + typeAt[i].height));
      t.style.fontWeight = out ? String(Math.round((480 - 340 * out) / 10) * 10) : "";
      t.style.color = out ? `rgb(22 21 20 / ${(1 - out * 0.55).toFixed(2)})` : "";
    });
    pictures.forEach((p, i) => {
      const out = clamp((tall * 0.42 - picsAt[i]) / (tall * 0.42 - 70));
      p.style.transform = out ? `perspective(1600px) rotateX(${(out * 16).toFixed(2)}deg) scale(${(1 - out * 0.07).toFixed(4)})` : "";
      if (out || p.style.filter) p.style.filter = out ? `opacity(${(1 - out * 0.6).toFixed(2)})` : "";
    });
    heads.forEach((h, i) => h.classList.toggle("duck", headsAt[i] < bar.offsetHeight + 46));

    const gone = clamp(-(g.top - 60) / Math.max(1, g.height));
    shots.forEach((s, i) => (s.style.translate = gone ? `0 ${(-[0, 46, 14, 64, 28][columns[i] % 5] * gone * 1.6).toFixed(1)}px` : ""));

    const half = tall * 0.45;
    const shut = 1 - Math.max(0, Math.min(1, (innerHeight - w.top) / half, w.bottom / half));
    wall.style.clipPath = shut > 0.001 ? `inset(0 ${(side * shut).toFixed(1)}px round ${(18 * shut).toFixed(1)}px)` : "";
    blue.classList.toggle("down", !ready || top < 128 || top > innerHeight - 40);
    end();
    return w.top < innerHeight && w.bottom > 0;
  };

  // The frame hangs from a nail, so scrolling makes it swing.
  const tick = () => {
    running = 0;
    const y = scrollY;
    push = y - lastY;
    lastY = y;
    const seen = write();
    if (seen) speed += Math.max(-1.1, Math.min(1.1, push * 0.018));
    speed += -sway * 0.045;
    speed *= 0.93;
    sway = Math.max(-5, Math.min(5, sway + speed));
    const calm = Math.abs(sway) < 0.02 && Math.abs(speed) < 0.02;
    frame.style.rotate = calm ? "" : `${sway.toFixed(2)}deg`;
    if (calm) sway = speed = 0;
    else running = requestAnimationFrame(tick);
  };
  const wake = () => void (running ||= requestAnimationFrame(tick));
  later(() => ((ready = true), wake()), 1400);
  window.addEventListener("scroll", wake, { signal, passive: true });
  window.addEventListener("resize", () => (measure(), wake()), { signal });
  onLeave(() => cancelAnimationFrame(running));
  wake();
}
