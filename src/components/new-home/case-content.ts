import type { Picture } from "./content";

/**
 * The shape of a project page. The stories live in `content/new-work.json`, edited at `/admin/work`.
 * Their order is the order of the "Next" link.
 */
export type Plate = { fit: "bleed" | "screen" | "phones"; shots: Picture[]; ground?: string; note?: string };
/** A small label on the left, the reading on the right. */
export type Row = { label: string; text: string[] };
export type Block =
  | ({ kind: "plate" } & Plate)
  | { kind: "pair"; wide?: "left" | "right"; plates: Plate[] }
  | { kind: "text"; rows: Row[] }
  | { kind: "quote"; quote: string; name: string; from: string };

export type Story = {
  slug: string;
  /** Hidden stories stay in the admin only. */
  hidden?: boolean;
  name: string;
  /** Finishes the name, in grey. */
  line: string;
  facts: { label: string; value: string; href?: string }[];
  cover: Picture;
  statement: string;
  chapters: { title: string; blocks: Block[] }[];
  end: { title: string; text: string[] };
};
