import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { notFound } from "next/navigation";
import { CasePage } from "@/components/new-home/case-page";
import { getHome, getStories, getStory } from "@/lib/content/new-home";
import { shareCard } from "@/lib/content/share-card";

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });

type Props = { params: Promise<{ slug: string }> };

/** A project added in the admin gets its page on the first visit, with no new build. */
export const generateStaticParams = async () => (await getStories()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getStory((await params).slug);
  if (!found) return { title: "Page not found, by Deron" };
  const { slug, name, statement, cover } = found.story;
  return shareCard({ path: `/work/${slug}`, title: `${name}, by Deron`, description: statement, picture: cover.src });
}

export default async function Page({ params }: Props) {
  const [found, home] = await Promise.all([getStory((await params).slug), getHome()]);
  if (!found) notFound();
  return (
    <div className={hanken.variable}>
      <CasePage key={found.story.slug} story={found.story} next={found.next} me={home.intro} />
    </div>
  );
}
