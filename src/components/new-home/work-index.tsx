import Image from "next/image";
import { Go } from "./bar";
import type { Story } from "./case-content";
import { CASE, type HomeContent, type Picture } from "./content";

type Entry = { name: string; line: string; href: string; cover: Picture; facts: string[]; more: string };

const fact = (s: Story, label: string) => s.facts.find((f) => f.label === label)?.value;

/** Every project, one row each. It reads the project pages themselves, so the two always agree. */
export const workEntries = (home: HomeContent, stories: Story[]): Entry[] => {
  const { first } = home.work;
  return [
    { name: first.name, line: first.line, href: first.href, cover: first.slides[0], facts: [], more: first.more },
    ...stories.map((s) => ({
      name: s.name,
      line: s.line,
      href: `${CASE}/${s.slug}`,
      cover: s.cover,
      facts: ["Role", "Time", "Status"].map((l) => fact(s, l)).filter((v): v is string => !!v),
      more: `Read about ${s.name}`,
    })),
  ];
};

export function WorkIndex({ entries }: { entries: Entry[] }) {
  return (
    <ol className="wx">
      {entries.map((e, i) => (
        <li key={e.href} data-in>
          <Go href={e.href} className="wx-row">
            <span className="wx-pic">
              <Image src={e.cover.src} width={e.cover.width} height={e.cover.height} alt="" sizes="(max-width: 760px) 100vw, 400px" priority={i < 2} />
            </span>
            <span className="wx-text">
              <h2>
                {e.name} <span className="cs-line">{e.line}</span>
              </h2>
              {e.facts.length > 0 && (
                <span className="wx-facts">
                  {e.facts.map((f, j) => (
                    <span key={j}>{f}</span>
                  ))}
                </span>
              )}
              <span className="wx-more open">{e.more}</span>
            </span>
          </Go>
        </li>
      ))}
    </ol>
  );
}
