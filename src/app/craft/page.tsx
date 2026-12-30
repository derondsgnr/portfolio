import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { notFound } from "next/navigation";
import { craftShelves } from "@/components/new-home/craft-shelves";
import { CraftWall } from "@/components/new-home/craft-wall";
import { PageShell } from "@/components/new-home/page-shell";
import { getCraftDocument } from "@/lib/content/craft";
import { getExplorations } from "@/lib/content/explorations";
import { getNav, isPathHidden } from "@/lib/content/nav";
import { getHome } from "@/lib/content/new-home";
import { shareCard } from "@/lib/content/share-card";

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });

const shelves = async () => craftShelves(await getCraftDocument(), await getExplorations());

export async function generateMetadata(): Promise<Metadata> {
  const picture = (await shelves())[0]?.pieces[0]?.image;
  return shareCard({ path: "/craft", title: "Craft, by Deron", description: "The work between the work. Explorations, brand ideas and interface pieces.", picture });
}

export default async function Page() {
  if (await isPathHidden("/craft")) notFound();
  const [home, nav, walls] = await Promise.all([getHome(), getNav(), shelves()]);
  return (
    <div className={hanken.variable}>
      <PageShell home={home} nav={nav} path="/craft" name="Craft" line="The work between the work." head={0}>
        <CraftWall shelves={walls} />
      </PageShell>
    </div>
  );
}
