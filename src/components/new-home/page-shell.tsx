import type { ReactNode } from "react";
import type { NavItem } from "@/lib/content/nav";
import { Bar, Go } from "./bar";
import { DOG, HEADS, characterSvg } from "./characters";
import { HOME, link, type HomeContent } from "./content";
import { PageStage } from "./page-stage";
import { Words } from "./words";
import "./new-home.css";
import "./type.css";
import "./motion.css";
import "./case.css";
import "./pages.css";

/** The frame Work, Craft and Now share: the bar, a name finished in grey, one character, and ways to go on. */
export function PageShell({ home, nav, path, name, line, head, children }: { home: HomeContent; nav: NavItem[]; path: string; name: string; line: string; head: number; children: ReactNode }) {
  const words = line.split(" ");
  const last = words.pop() ?? "";
  return (
    <PageStage>
      <Bar me={home.intro} home={HOME} night />
      <main className="pg">
        <header className="pg-top">
          <h1>
            <Words text={name} from={80} />{" "}
            <span className="cs-line">
              {words.length > 0 && <Words text={words.join(" ")} from={200} />}{" "}
              <span className="nb">
                <Words text={last} from={200 + words.length * 45} />
                <button
                  type="button"
                  className={HEADS[head][0] === DOG ? "pg-face pet" : "pg-face"}
                  data-head={head}
                  aria-label={HEADS[head][0] === DOG ? "Pet the dog" : "Meet another one"}
                  dangerouslySetInnerHTML={{ __html: characterSvg(...HEADS[head]) }}
                />
              </span>
            </span>
          </h1>
        </header>
        {children}
      </main>
      <footer className="hello pg-end">
        <h2>{home.contact.title}</h2>
        <nav aria-label="Contact">
          {home.contact.links.map((c, i) => (
            <Go key={i} href={link(c.href)}>
              {c.name}
            </Go>
          ))}
        </nav>
        <nav aria-label="Pages" className="pg-more">
          {nav
            .filter((n) => (n.path ?? n.href) !== path)
            .map((n) => (
              <Go key={n.label} href={n.path ?? n.href ?? HOME}>
                {n.label}
              </Go>
            ))}
        </nav>
      </footer>
    </PageStage>
  );
}
