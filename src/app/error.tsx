"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Hanken_Grotesk } from "next/font/google";
import { useRouter } from "next/navigation";
import { HEADS, characterSvg } from "@/components/new-home/characters";
import { wakeFaces } from "@/components/new-home/faces";
import { Words } from "@/components/new-home/words";
import "@/components/new-home/new-home.css";
import "@/components/new-home/type.css";
import "@/components/new-home/motion.css";
import "@/components/new-home/case.css";
import "@/components/new-home/pages.css";

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });
const HEAD = 3;
/** When Try again was last pressed. Kept outside, because a second failure can draw this page afresh. */
let tried = 0;

/** Needs nothing from the content files, because they may be what failed. `lost` tells the old dark frame to stand aside (pages.css). */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  const face = useRef<HTMLSpanElement>(null);
  const [trying, start] = useTransition();
  const [again, setAgain] = useState(false);
  useEffect(() => {
    console.error("Unhandled error:", error);
    setAgain(Date.now() - tried < 30000);
  }, [error]);

  useEffect(() => {
    const el = face.current;
    if (!el) return;
    const leave = new AbortController();
    const undo: (() => void)[] = [];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    wakeFaces({ signal: leave.signal, still, onLeave: (run) => undo.push(run) }).meet(el, HEADS[HEAD][1]);
    return () => {
      leave.abort();
      undo.forEach((run) => run());
    };
  }, []);

  // The refresh asks the server again. A reset alone would show the same failure.
  const retry = () => {
    tried = Date.now();
    start(() => {
      router.refresh();
      reset();
    });
  };

  const [line, last] = again ? ["It is still not working. Try again", "later."] : ["Try again, or come back in a few", "minutes."];
  return (
    <div className={`${hanken.variable} lost`}>
      <div className="site">
        <main className="pg pg-alone">
          <header className="pg-top">
            <h1 aria-live="polite">
              <Words text="Something broke" from={80} />{" "}
              <span className="cs-line" key={line}>
                <Words text={line} from={again ? 0 : 200} />{" "}
                <span className="nb">
                  <Words text={last} from={again ? 320 : 560} />
                  <span ref={face} className={trying ? "pg-face busy" : "pg-face"} dangerouslySetInnerHTML={{ __html: characterSvg(...HEADS[HEAD]) }} />
                </span>
              </span>
            </h1>
          </header>
          <div className="pg-ways">
            <button type="button" className="open" onClick={retry} disabled={trying}>
              {trying ? "Trying" : "Try again"}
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
