"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { sky } from "./bring-to-life";
import { go } from "./moves";

/** Work, Craft and Now. The clock runs, and anything marked `data-in` below the first screen rises as you reach it. */
export function PageStage({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const leave = new AbortController();
    const undo: (() => void)[] = [];
    sky({ root: el, one: <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(s) as T, signal: leave.signal, onLeave: (run) => undo.push(run) });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const seen = new IntersectionObserver((entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .forEach((e, i) => {
            seen.unobserve(e.target);
            go(e.target, { opacity: 0, transform: "translateY(28px)" }, { delay: i * 60 });
          });
      });
      el.querySelectorAll("[data-in]").forEach((part) => part.getBoundingClientRect().top > innerHeight && seen.observe(part));
      undo.push(() => seen.disconnect());
    }
    return () => {
      leave.abort();
      undo.forEach((run) => run());
    };
  }, []);
  return (
    <div className="site" id="top" ref={root}>
      {children}
    </div>
  );
}
