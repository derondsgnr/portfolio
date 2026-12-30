import { Hanken_Grotesk } from "next/font/google";
import "@/components/new-home/new-home.css";
import "@/components/new-home/type.css";
import "@/components/new-home/motion.css";
import "@/components/new-home/case.css";
import "@/components/new-home/pages.css";

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });

/** White from the first moment. The word waits a little, so a quick load never shows it. */
export default function Loading() {
  return (
    <div className={hanken.variable}>
      <div className="site">
        <p className="pg-wait" role="status">
          Loading
        </p>
      </div>
    </div>
  );
}
