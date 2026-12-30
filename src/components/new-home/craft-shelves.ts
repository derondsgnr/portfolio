import type { CraftDocument, CraftLayoutMode } from "@/lib/content/craft-model";
import type { Exploration } from "@/lib/content/explorations";

export type Piece = { title: string; kind: string; note: string; image: string; width?: number; height?: number; video?: string; lottie?: string };
export type Shelf = { title: string; look: CraftLayoutMode; pieces: Piece[] };

/** Craft sections first, then explorations. A picture that already hangs above is not hung twice. */
export function craftShelves(doc: CraftDocument, explorations: Exploration[]): Shelf[] {
  const shelves: Shelf[] = doc.sections.map((s) => ({
    title: s.title ?? "",
    look: s.layoutMode,
    pieces: s.items
      .filter((c) => c.image || c.videoUrl || c.lottieUrl)
      .map((c) => ({ title: c.title, kind: c.category, note: c.description, image: c.image, width: c.width, height: c.height, video: c.videoUrl, lottie: c.lottieUrl })),
  }));
  const hung = new Set(shelves.flatMap((s) => s.pieces.map((p) => p.image)));
  const extra: Piece[] = explorations
    .filter((e) => e.videoUrl || e.lottieUrl || (e.image && !hung.has(e.image)))
    .map((e) => ({ title: e.title, kind: e.category, note: "", image: e.image, video: e.videoUrl, lottie: e.lottieUrl }));
  const moving = extra.some((p) => p.video || p.lottie);
  return [...shelves, { title: moving ? "Motion" : "Explorations", look: "masonry-3" as const, pieces: extra }].filter((s) => s.pieces.length);
}
