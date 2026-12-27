import type { HomeContent, Picture } from "./content";
import type { Block, Plate, Story } from "./case-content";

/**
 * One check for the editor, the save and the page. The page falls back to the last good copy when it fails,
 * so a broken save can never take the site down.
 */
export type Problem = { at: string; says: string };

type Bag = Record<string, unknown>;
const bag = (v: unknown): Bag => (v && typeof v === "object" && !Array.isArray(v) ? (v as Bag) : {});
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

function checker() {
  const problems: Problem[] = [];
  const say = (at: string, says: string) => void problems.push({ at, says });
  const text = (at: string, v: unknown, name: string) => {
    if (typeof v !== "string" || !v.trim()) say(at, `${name} is empty`);
  };
  /** May be left empty, but never something other than words. */
  const maybe = (at: string, v: unknown, name: string) => {
    if (v !== undefined && typeof v !== "string") say(at, `${name} is not text`);
  };
  const href = (at: string, v: unknown, name = "Link") => {
    if (typeof v !== "string" || !/^(https?:\/\/[^\s]+\.[^\s]+|mailto:[^\s@]+@[^\s@]+|\/(?!\/)[^\s]*|#[\w-]+)$/.test(v))
      say(at, `${name} should start with https://, mailto:, / or #`);
  };
  const src = (at: string, v: unknown, name = "Picture") => {
    if (typeof v !== "string" || !/^(https:\/\/[^\s]+|\/(?!\/)[^\s]+)$/.test(v)) say(at, `${name} is missing`);
  };
  const color = (at: string, v: unknown) => {
    if (v !== undefined && v !== "" && !/^#[0-9a-f]{6}$/i.test(String(v))) say(at, "Background color should look like #012438");
  };
  const picture = (at: string, v: unknown, name = "Picture") => {
    const p = bag(v) as Partial<Picture>;
    src(at, p.src, name);
    if (p.src && !(Number(p.width) > 0 && Number(p.height) > 0)) say(at, `${name} has no size. Choose it again`);
    if (p.src && (typeof p.alt !== "string" || !p.alt.trim())) say(at, `${name} needs a description`);
  };
  const some = (at: string, v: unknown, name: string, min: number, max = 99) => {
    const n = list(v).length;
    if (!Array.isArray(v) || n < min) say(at, min === 1 ? `Add at least one ${name}` : `This needs ${min} ${name}s`);
    else if (n > max) say(at, `Keep it to ${max} ${name}s`);
    return list(v);
  };
  return { problems, say, text, maybe, href, src, color, picture, some };
}

export function checkHome(raw: unknown): Problem[] {
  const c = checker();
  const h = bag(raw) as unknown as HomeContent;
  const strength = (at: string, v: unknown) => {
    const s = bag(v);
    c.text(at, s.title, "Title");
    c.text(at, s.text, "Text");
    if (s.link !== undefined) {
      c.text(at, bag(s.link).name, "Link name");
      c.href(at, bag(s.link).href);
    }
  };
  const project = (at: string, v: unknown) => {
    const p = bag(v);
    c.text(at, p.id, "Id");
    c.text(at, p.name, "Name");
    c.text(at, p.kind, "What I did");
    c.text(at, p.line, "Text");
    c.text(at, p.more, "Link name");
    c.href(at, p.href);
    c.color(at, p.ground);
    c.some(at, p.slides, "picture", 1, 5).forEach((s, i) => {
      c.picture(at, s, `Picture ${i + 1}`);
      c.text(at, bag(s).label, `Picture ${i + 1} name`);
      c.maybe(at, bag(s).line, `Picture ${i + 1} line`);
    });
  };

  c.text("Page details", bag(h.seo).title, "Browser title");
  c.maybe("Page details", bag(h.seo).description, "Search description");

  const intro = bag(h.intro);
  c.text("Intro", intro.name, "Name");
  c.text("Intro", intro.role, "Role");
  c.maybe("Intro", intro.place, "Where you work");
  c.picture("Intro", intro.picture, "Portrait");
  c.some("Intro", intro.title, "headline line", 2, 2).forEach((t, i) => c.text("Intro", t, `Headline line ${i + 1}`));
  c.some("Intro", intro.lines, "small line", 3, 3).forEach((t, i) => c.text("Intro", t, `Small line ${i + 1}`));

  const work = bag(h.work);
  c.text("Projects", work.title, "Heading");
  project("Projects, first", work.first);
  c.some("Projects", work.pair, "project", 2, 2).forEach((p, i) => project(`Projects, ${i ? "third" : "second"}`, p));
  project("Projects, fourth", work.wide);
  c.some("Smaller projects", work.small, "project", 1, 8).forEach((v, i) => {
    const p = bag(v);
    const at = `Smaller projects, ${p.name || i + 1}`;
    c.text(at, p.id, "Id");
    c.text(at, p.name, "Name");
    c.text(at, p.kind, "Kind of work");
    c.href(at, p.href);
    c.picture(at, p.cover);
  });

  const thinking = bag(h.thinking);
  c.text("Thinking", thinking.title, "Heading");
  strength("Thinking, JET", thinking.ride);
  strength("Thinking, Urban", thinking.trip);
  strength("Thinking, CareerEdge", thinking.menu);

  const visuals = bag(h.visuals);
  c.text("Visual work", visuals.title, "Heading");
  const ids = c.some("Visual work", visuals.items, "picture", 1, 40).map((v, i) => {
    const at = `Visual work, ${bag(v).name || i + 1}`;
    c.text(at, bag(v).id, "Id");
    c.text(at, bag(v).name, "Name");
    c.picture(at, v);
    return bag(v).id;
  });
  if (new Set(ids).size !== ids.length) c.say("Visual work", "Two pictures share the same id");

  const industries = bag(h.industries);
  c.text("Industries", industries.title, "Heading");
  c.some("Industries", industries.items, "industry", 1, 20).forEach((v, i) => {
    const at = `Industries, ${bag(v).name || i + 1}`;
    c.text(at, bag(v).name, "Name");
    c.some(at, bag(v).work, "project", 1, 12).forEach((w) => {
      c.text(at, bag(w).name, "Project name");
      c.href(at, bag(w).href);
      c.src(at, bag(w).peek, "Hover picture");
    });
  });

  const strengths = bag(h.strengths);
  c.text("Strengths", strengths.title, "Heading");
  c.text("Strengths", strengths.line, "Line under the heading");
  strength("Strengths, AI", strengths.check);
  strength("Strengths, building", strengths.build);
  strength("Strengths, marketing", strengths.reach);
  c.picture("Strengths, marketing", bag(strengths.reach).picture);

  const people = bag(h.people);
  c.text("People", people.title, "Heading");
  strength("People", people.lead);
  c.text("People", people.read, "Who I study");

  const wall = bag(h.wall);
  c.text("Kind words", wall.ask, "Button");
  c.some("Kind words", wall.words, "quote", 1, 2).forEach((v, i) => {
    c.text("Kind words", bag(v).quote, `Quote ${i + 1}`);
    c.text("Kind words", bag(v).name, `Quote ${i + 1} name`);
    c.text("Kind words", bag(v).from, `Quote ${i + 1} role`);
  });
  c.text("Coloring", bag(h.lake).title, "Heading");
  const contact = bag(h.contact);
  c.text("Contact", contact.title, "Heading");
  c.some("Contact", contact.links, "link", 1, 8).forEach((v) => {
    c.text("Contact", bag(v).name, "Link name");
    c.href("Contact", bag(v).href, String(bag(v).name || "Link"));
  });
  return c.problems;
}

export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Empty is fine in a hidden project. A missing piece is not, because the editor opens every one. */
function whole(s: Story): boolean {
  const words = (o: unknown, ...keys: string[]) => keys.every((k) => typeof bag(o)[k] === "string");
  const every = (v: unknown, ok: (x: Bag) => boolean) => Array.isArray(v) && v.every((x) => ok(bag(x)));
  const plate = (p: Bag) => words(p, "fit") && every(p.shots, (x) => words(x, "src", "alt"));
  const part = (b: Bag) =>
    b.kind === "plate"
      ? plate(b)
      : b.kind === "pair"
        ? every(b.plates, plate)
        : b.kind === "quote"
          ? words(b, "quote", "name", "from")
          : b.kind === "text" && every(b.rows, (r) => words(r, "label") && Array.isArray(r.text));
  return (
    words(s, "statement") &&
    ["string", "undefined"].includes(typeof s.line) &&
    words(s.cover, "src", "alt") &&
    every(s.facts, (f) => words(f, "label", "value")) &&
    every(s.chapters, (x) => words(x, "title") && every(x.blocks, part)) &&
    words(s.end, "title") &&
    Array.isArray(bag(s.end).text)
  );
}

export function checkStory(raw: unknown): Problem[] {
  const c = checker();
  const s = bag(raw) as unknown as Story;
  if (typeof s.slug !== "string" || !SLUG.test(s.slug)) c.say("Opening", "Address should be small letters, numbers and dashes");
  c.text("Opening", s.name, "Name");
  // A hidden project can be saved half written. It has to be whole before it is shown.
  if (s.hidden) {
    if (!whole(s)) c.say("Opening", "Part of this project is missing from its file");
    return c.problems;
  }
  c.text("Opening", s.line, "Line after the name");
  c.text("Opening", s.statement, "Statement");
  c.picture("Opening", s.cover, "Cover");
  c.some("Facts", s.facts, "fact", 1, 4).forEach((v) => {
    c.text("Facts", bag(v).label, "Label");
    c.text("Facts", bag(v).value, "Value");
    if (bag(v).href) c.href("Facts", bag(v).href);
  });
  const plate = (at: string, v: unknown) => {
    const p = bag(v) as unknown as Plate;
    if (!["bleed", "screen", "phones"].includes(p.fit)) c.say(at, "Choose how the picture sits");
    c.color(at, p.ground);
    c.maybe(at, p.note, "Caption");
    c.some(at, p.shots, "picture", 1, p.fit === "phones" ? 4 : 1).forEach((shot) => c.picture(at, shot));
  };
  c.some("Chapters", s.chapters, "chapter", 1, 12).forEach((v, i) => {
    const at = `Chapter ${i + 1}`;
    c.text(at, bag(v).title, "Title");
    c.some(at, bag(v).blocks, "part", 1, 20).forEach((raw) => {
      const b = bag(raw) as unknown as Block;
      if (b.kind === "plate") plate(at, b);
      else if (b.kind === "pair") c.some(at, b.plates, "picture", 2, 2).forEach((p) => plate(at, p));
      else if (b.kind === "quote") {
        c.text(at, b.quote, "Quote");
        c.text(at, b.name, "Quote name");
        c.text(at, b.from, "Quote role");
      } else if (b.kind === "text")
        c.some(at, b.rows, "row", 1, 12).forEach((r) => {
          c.text(at, bag(r).label, "Label");
          c.some(at, bag(r).text, "paragraph", 1).forEach((t) => c.text(at, t, "Paragraph"));
        });
      else c.say(at, "One part has an unknown type");
    });
  });
  c.text("Ending", bag(s.end).title, "Title");
  c.some("Ending", bag(s.end).text, "paragraph", 1).forEach((t) => c.text("Ending", t, "Paragraph"));
  return c.problems;
}

export function checkWork(raw: unknown): Problem[] {
  if (!Array.isArray(raw)) return [{ at: "Projects", says: "The list is missing" }];
  const problems = raw.flatMap((s) => checkStory(s).map((p) => ({ ...p, at: `${bag(s).name || "New project"}, ${p.at}` })));
  if (!raw.some((s) => !bag(s).hidden)) problems.push({ at: "Projects", says: "Keep at least one project on the site" });
  if (new Set(raw.map((s) => bag(s).slug)).size !== raw.length) problems.push({ at: "Projects", says: "Two projects share the same address" });
  return problems;
}

/** Straight quotes become the curly ones the page is set in. Links, addresses and ids are left alone. */
export function tidy<T>(value: T, key = ""): T {
  if (typeof value === "string") {
    const v = value.trim();
    if (["src", "href", "peek", "id", "slug", "ground", "fit", "kind"].includes(key) && !(key === "kind" && /\s/.test(v))) return v as T;
    return v
      .replace(/(^|[\s([—–])"/g, "$1“")
      .replace(/"/g, "”")
      .replace(/(^|[\s([—–“])'(?!\d0s|t(?:is|il)\b)/g, "$1‘")
      .replace(/'/g, "’") as T;
  }
  if (Array.isArray(value)) {
    const next = value.map((v) => tidy(v, key));
    // Empty paragraphs at the end of a box are not paragraphs.
    return (key === "text" ? next.filter((v) => v !== "") : next) as T;
  }
  if (value && typeof value === "object") {
    const out: Bag = {};
    for (const [k, v] of Object.entries(value)) {
      const next = tidy(v, k);
      // An emptied optional field is left out, so it never comes back as an empty box on the page.
      if (next === "" && ["note", "ground", "href", "line", "wide"].includes(k)) continue;
      if (next !== undefined) out[k] = next;
    }
    return out as T;
  }
  return value;
}
