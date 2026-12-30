import type { Metadata } from "next";
import { getSiteMeta } from "./site-meta";

/** Title, address and link preview for one page. With no picture of its own, a page shows the site's banner. */
export async function shareCard({ path, title, description, picture }: { path: string; title: string; description: string; picture?: string }): Promise<Metadata> {
  const { ogImage, siteName } = await getSiteMeta();
  const image = picture || ogImage;
  const images = image ? [image] : undefined;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName, images, type: "website" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
