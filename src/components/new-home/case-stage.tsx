"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { bringCaseToLife } from "./case-motion";

/** The project page is drawn on the server. This only adds movement, the same way the home does. */
export function CaseStage({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => (root.current ? bringCaseToLife(root.current) : undefined), []);
  return (
    <div className="site" id="top" ref={root}>
      {children}
    </div>
  );
}
