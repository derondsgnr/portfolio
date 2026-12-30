import type { LibraryPicture } from "@/components/admin/page-editor/picture-field";
import { readHome, readWork } from "./new-home";
import { getMediaLibrary } from "./media-library";

/** Every picture the editors can offer: the ones on the new pages first, then the rest of the site's. */
export async function getPictureLibrary(): Promise<LibraryPicture[]> {
  const [home, work, rest] = await Promise.all([readHome(), readWork(), getMediaLibrary().catch(() => [])]);
  const found = new Map<string, LibraryPicture>();
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (!v || typeof v !== "object") return;
    const p = v as Record<string, unknown>;
    if (typeof p.src === "string" && !found.has(p.src)) found.set(p.src, { src: p.src, name: String(p.alt ?? ""), width: Number(p.width), height: Number(p.height) });
    Object.values(p).forEach(walk);
  };
  walk(home);
  walk(work);
  for (const m of rest) if (m.type === "image" && !found.has(m.url)) found.set(m.url, { src: m.url, name: m.label });
  return [...found.values()];
}
