"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { bringToLife } from "./bring-to-life";

/**
 * The page is drawn on the server. This only adds movement and the small surprises.
 * Nothing here holds React state, so React never redraws the parts the script animates.
 */
export function HomeStage({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => (root.current ? bringToLife(root.current) : undefined), []);
  return (
    <div className="site" id="top" ref={root}>
      {children}
    </div>
  );
}
