import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { notFound } from "next/navigation";
import { NOW_LINE, NowView } from "@/components/new-home/now-view";
import { PageShell } from "@/components/new-home/page-shell";
import { getNav, isPathHidden } from "@/lib/content/nav";
import { getHome } from "@/lib/content/new-home";
import { getNow } from "@/lib/content/now";
import { shareCard } from "@/lib/content/share-card";

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });

export const dynamic = "force-dynamic";

export const generateMetadata = (): Promise<Metadata> => shareCard({ path: "/now", title: "Now, by Deron", description: "What I am working on at the moment." });

export default async function NowPage() {
  if (await isPathHidden("/now")) notFound();
  const [home, nav, now] = await Promise.all([getHome(), getNav(), getNow()]);
  return (
    <div className={hanken.variable}>
      <PageShell home={home} nav={nav} path="/now" name="Now" line={NOW_LINE[now.status] ?? "At work."} head={5}>
        <NowView now={now} />
      </PageShell>
    </div>
  );
}
