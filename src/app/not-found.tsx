import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { Go } from "@/components/new-home/bar";
import { HOME } from "@/components/new-home/content";
import { PageShell } from "@/components/new-home/page-shell";
import { getNav } from "@/lib/content/nav";
import { getHome } from "@/lib/content/new-home";

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });

export const metadata: Metadata = { title: "Page not found, by Deron" };

/** Any broken link, and any page hidden in the admin. `lost` tells the old dark frame to stand aside (pages.css). */
export default async function NotFound() {
  const [home, nav] = await Promise.all([getHome(), getNav()]);
  return (
    <div className={`${hanken.variable} lost`}>
      {/* Home is the main way on, so the list below leaves it out. */}
      <PageShell home={home} nav={nav} path="/" name="Page not found" line="The link may be old or mistyped." head={4}>
        <Go href={HOME} className="open">
          Back to home
        </Go>
      </PageShell>
    </div>
  );
}
