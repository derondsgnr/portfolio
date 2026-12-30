"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { bringPageToLife } from "./page-motion";

/** Work, Craft, Now and Page not found are drawn on the server. This only adds movement, the same way the home does. */
export function PageStage({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => (root.current ? bringPageToLife(root.current) : undefined), []);
  return (
    <div className="site" id="top" ref={root}>
      {children}
    </div>
  );
}
