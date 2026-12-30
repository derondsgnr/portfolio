"use client";

import { startTransition, useEffect } from "react";
import { Hanken_Grotesk } from "next/font/google";
import { useRouter } from "next/navigation";
import { HEADS, characterSvg } from "@/components/new-home/characters";
import "@/components/new-home/new-home.css";
import "@/components/new-home/type.css";
import "@/components/new-home/motion.css";
import "@/components/new-home/case.css";
import "@/components/new-home/pages.css";

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });

/** Needs nothing from the content files, because they may be what failed. `lost` tells the old dark frame to stand aside (pages.css). */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  useEffect(() => {
    console.error("Unhandled error:", error);
  }, [error]);

  // The refresh asks the server again. A reset alone would show the same failure.
  const again = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });

  return (
    <div className={`${hanken.variable} lost`}>
      <div className="site">
        <main className="pg pg-alone">
          <header className="pg-top">
            <h1>
              Something broke{" "}
              <span className="cs-line">
                Try again, or come back in a few{" "}
                <span className="nb">
                  minutes.
                  <span className="pg-face" dangerouslySetInnerHTML={{ __html: characterSvg(...HEADS[3]) }} />
                </span>
              </span>
            </h1>
          </header>
          <div className="pg-ways">
            <button type="button" className="open" onClick={again}>
              Try again
            </button>
            {/* A full load, in case the page in hand is what broke. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="open">
              Back to home
            </a>
          </div>
        </main>
      </div>
    </div>
  );
}
