/**
 * The shape of the new home, and the few things on it that stay in code.
 * Its words and pictures live in `content/new-home.json` and are edited at `/admin/home`.
 * The browser script imports this file, so keep loaders out of it.
 */

export type Picture = { src: string; width: number; height: number; alt: string };
/** `line` says what a slide is. `whole` fits the picture inside its frame instead of filling it. */
export type Slide = Picture & { label: string; line?: string; whole?: boolean };
export type Links = { name: string; href: string };

/** `ground` fills the space around a picture that is shown whole. */
export type Project = { id: string; name: string; kind: string; line: string; href: string; more: string; ground?: string; slides: Slide[] };
export type SmallProject = { id: string; name: string; kind: string; href: string; cover: Picture };
export type Strength = { title: string; text: string; link?: Links };

export type HomeContent = {
  seo: { title: string; description: string };
  /** The last word of each title line and small line sits beside a drawing. */
  intro: { name: string; role: string; place?: string; picture: Picture; title: string[]; lines: string[] };
  work: { title: string; first: Project; pair: Project[]; wide: Project; small: SmallProject[] };
  /** One decision each, beside the demo that shows it. */
  thinking: { title: string; ride: Strength; trip: Strength; menu: Strength };
  /** `alt` is what a screen reader hears, `name` is the short label people see. */
  visuals: { title: string; items: (Picture & { id: string; name: string })[] };
  /** `peek` is the picture that shows on hover. */
  industries: { title: string; items: { name: string; work: { name: string; href: string; peek: string }[] }[] };
  strengths: { title: string; line: string; check: Strength; build: Strength; reach: Strength & { picture: Picture } };
  people: { title: string; lead: Strength; read: string };
  wall: { ask: string; words: { quote: string; name: string; from: string }[] };
  lake: { title: string };
  contact: { title: string; links: Links[] };
};

/** Where the new pages live. On launch these become "/" and "/work". */
export const HOME = "/preview/home";
export const CASE = "/preview/work";
/** Content always says `/work/...`, so it stays right after launch. */
export const link = (href: string) => (href.startsWith("/work/") ? CASE + href.slice(5) : href);

export const HUES = [
  { name: "Blue", hue: "#3f6bff", ink: "#fff" },
  { name: "Red", hue: "#ff4d2e", ink: "#161514" },
  { name: "Pink", hue: "#ff8fc7", ink: "#161514" },
  { name: "Yellow", hue: "#ffd12e", ink: "#161514" },
  { name: "Black", hue: "#161514", ink: "#fff" },
];

export const CORNERS = [
  { name: "Square", radius: 4 },
  { name: "Soft", radius: 12 },
  { name: "Round", radius: 26 },
];

/** Drawings from Lake, by their place on the 8 by 5 sheet. `done` ones start colored. */
export const DRAWINGS = [27, 6, 25, 14, 34, 8, 17, 5, 24, 35, 1, 31].map((place) => ({ place, done: [6, 34, 8, 24].includes(place) }));
/** The small sheets are for tiny drawings, so the opening stays light. */
export const LAKE = {
  lines: "/home/lake-lines.webp",
  color: "/home/lake-color.webp",
  smallLines: "/home/lake-lines-small.webp",
  smallColor: "/home/lake-color-small.webp",
};
export const lakeAt = (place: number) => `${(((place % 8) / 7) * 100).toFixed(3)}% ${((Math.floor(place / 8) / 4) * 100).toFixed(3)}%`;
