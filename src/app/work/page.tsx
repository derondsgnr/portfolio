import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/new-home/page-shell";
import { WorkIndex, workEntries } from "@/components/new-home/work-index";
import { getNav, isPathHidden } from "@/lib/content/nav";
import { getHome, getStories } from "@/lib/content/new-home";
import { shareCard } from "@/lib/content/share-card";

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });

export async function generateMetadata(): Promise<Metadata> {
  const [{ name }, ...rest] = workEntries(await getHome(), await getStories());
  const names = new Intl.ListFormat("en-GB").format([name, ...rest.map((e) => e.name)]);
  return shareCard({ path: "/work", title: "Work, by Deron", description: `What I have worked on, and my part in it: ${names}.` });
}

export default async function Page() {
  if (await isPathHidden("/work")) notFound();
  const [home, stories, nav] = await Promise.all([getHome(), getStories(), getNav()]);
  return (
    <div className={hanken.variable}>
      <PageShell home={home} nav={nav} path="/work" name="Work" line="What I have worked on, and my part in it." head={6}>
        <WorkIndex entries={workEntries(home, stories)} />
      </PageShell>
    </div>
  );
}
