import { Hanken_Grotesk } from "next/font/google";
import { Bar } from "@/components/new-home/bar";
import { HOME } from "@/components/new-home/content";
import { PageStage } from "@/components/new-home/page-stage";
import { getHome } from "@/lib/content/new-home";
import "@/components/new-home/new-home.css";
import "@/components/new-home/type.css";
import "@/components/new-home/motion.css";
import "@/components/new-home/case.css";
import "@/components/new-home/pages.css";

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });

/** The bar stays where it was, so only the page below it changes. The word waits a little, so a quick load never shows it. */
export default async function Loading() {
  const { intro } = await getHome();
  return (
    <div className={hanken.variable}>
      <PageStage>
        <Bar me={intro} home={HOME} />
        <p className="pg-wait" role="status">
          Loading
        </p>
      </PageStage>
    </div>
  );
}
