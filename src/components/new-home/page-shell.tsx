import type { ReactNode } from "react";
import type { NavItem } from "@/lib/content/nav";
import { Bar, Go } from "./bar";
import { HEADS, characterSvg } from "./characters";
import { HOME, link, type HomeContent } from "./content";
import { PageStage } from "./page-stage";
import "./new-home.css";
import "./type.css";
import "./motion.css";
import "./case.css";
import "./pages.css";

const Words = ({ text, from }: { text: string; from: number }) =>
  text.split(" ").map((word, i) => (
    <span key={i}>
      {i > 0 && " "}
      <span className="rise" style={{ animationDelay: `${from + i * 45}ms` }}>
        {word}
      </span>
    </span>
  ));

/** The frame Work, Craft and Now share: the bar, a name finished in grey, one character, and ways to go on. */
export function PageShell({ home, nav, path, name, line, head, children }: { home: HomeContent; nav: NavItem[]; path: string; name: string; line: string; head: number; children: ReactNode }) {
  const words = line.split(" ");
  const last = words.pop() ?? "";
  return (
    <PageStage>
      <Bar me={home.intro} home={HOME} />
      <main className="pg">
        <header className="pg-top">
          <h1>
            <Words text={name} from={80} />{" "}
            <span className="cs-line">
              {words.length > 0 && <Words text={words.join(" ")} from={200} />}{" "}
              <span className="nb">
                <Words text={last} from={200 + words.length * 45} />
                <span className="pg-face" dangerouslySetInnerHTML={{ __html: characterSvg(...HEADS[head]) }} />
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
