import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { NewHome } from "@/components/new-home/new-home";
import { getHome } from "@/lib/content/new-home";
import { shareCard } from "@/lib/content/share-card";

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });

export async function generateMetadata(): Promise<Metadata> {
  const { seo, intro } = await getHome();
  return shareCard({ path: "/", title: seo.title, description: seo.description || intro.title.join(" ") });
}

export default async function Page() {
  return (
    <div className={hanken.variable}>
      <NewHome home={await getHome()} />
    </div>
  );
}
