import { cache } from "react";
import { unstable_cache } from "next/cache";
import homeFile from "../../../content/new-home.json";
import workFile from "../../../content/new-work.json";
import type { HomeContent } from "@/components/new-home/content";
import type { Story } from "@/components/new-home/case-content";
import { checkHome, checkWork, type Problem } from "@/components/new-home/check";
import { readContentJson } from "./live-source";

/** Cleared by the save, so an edit shows at once. Otherwise the pages stay ready-made and fast. */
export const NEW_PAGES_TAG = "new-pages";

/** The copy that shipped with this build. It has passed the check, so it is always safe to show. */
const SHIPPED = { "new-home.json": homeFile, "new-work.json": workFile } as const;

async function good<T>(file: keyof typeof SHIPPED, check: (raw: unknown) => Problem[]): Promise<T> {
  const saved = await readContentJson<unknown>(file);
  if (saved !== null) {
    const problems = check(saved);
    if (!problems.length) return saved as T;
    console.error(`content/${file} has problems, showing the shipped copy`, problems.slice(0, 3));
  }
  return SHIPPED[file] as unknown as T;
}

/** Straight from the file, for the editors. */
export const readHome = () => good<HomeContent>("new-home.json", checkHome);
export const readWork = () => good<Story[]>("new-work.json", checkWork);

const options = { tags: [NEW_PAGES_TAG], revalidate: 300 };
export const getHome = cache(unstable_cache(readHome, ["new-home"], options));
/** Only what is on the site, in order. */
export const getStories = cache(async () => (await allStories()).filter((s) => !s.hidden));
const allStories = unstable_cache(readWork, ["new-work"], options);

export async function getStory(slug: string): Promise<{ story: Story; next: Story } | null> {
  const stories = await getStories();
  const at = stories.findIndex((s) => s.slug === slug);
  return at < 0 ? null : { story: stories[at], next: stories[(at + 1) % stories.length] };
}
