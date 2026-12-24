import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { NewHome } from "@/components/new-home/new-home";
import { getHome } from "@/lib/content/new-home";

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getHome();
  return { title: seo.title, description: seo.description || undefined, robots: { index: false, follow: false } };
}

export default async function Page() {
  return (
    <div className={hanken.variable}>
      <NewHome home={await getHome()} />
    </div>
  );
}
