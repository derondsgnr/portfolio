import Image from "next/image";
import Link from "next/link";
import { Bar, Go } from "./bar";
import { CaseStage } from "./case-stage";
import type { Block, Plate, Story } from "./case-content";
import { CASE, HOME, type HomeContent } from "./content";
import "./new-home.css";
import "./type.css";
import "./motion.css";
import "./case.css";

const WIDE = "(max-width: 760px) 100vw, 1200px";

function Words({ text, from, className }: { text: string; from: number; className?: string }) {
  return (
    <span className={className}>
      {text.split(" ").map((word, i) => (
        <span key={i}>
          {i > 0 && " "}
          <span className="rise" style={{ animationDelay: `${from + i * 45}ms` }}>
            {word}
          </span>
        </span>
      ))}
    </span>
  );
}

function PlateView({ plate, sizes }: { plate: Plate; sizes: string }) {
  const { fit, shots, ground, note } = plate;
  const each = fit === "phones" ? "(max-width: 760px) 62vw, 320px" : sizes;
  return (
    <figure className="cs-fig">
      <div className={`cs-plate cs-${fit} cs-n${shots.length}`} style={ground ? { background: ground } : undefined}>
        {shots.map((s, i) => (
          <Image key={i} src={s.src} width={s.width} height={s.height} alt={s.alt} sizes={each} quality={88} />
        ))}
      </div>
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}

function BlockView({ block }: { block: Block }) {
  if (block.kind === "plate") return <PlateView plate={block} sizes={WIDE} />;
  if (block.kind === "pair")
    return (
      <div className={`cs-pair${block.wide ? ` cs-wide-${block.wide}` : ""}`}>
        {block.plates.map((p, i) => (
          <PlateView key={i} plate={p} sizes="(max-width: 760px) 100vw, 700px" />
        ))}
      </div>
    );
  if (block.kind === "quote")
    return (
      <blockquote className="cs-quote">
        <p>{block.quote}</p>
        <footer>
          <b>{block.name}</b> {block.from}
        </footer>
      </blockquote>
    );
  return (
    <div className="cs-rows">
      {block.rows.map((r, i) => (
        <div key={i} className="cs-row">
          <h3>{r.label}</h3>
          <div>
            {r.text.map((t, j) => (
              <p key={j}>{t}</p>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function CasePage({ story, next, me }: { story: Story; next: Story; me: HomeContent["intro"] }) {
  return (
    <CaseStage>
      <Bar me={me} home={HOME} />
      <main className="cs">
        <header className="cs-top">
          <h1>
            <Words text={story.name} from={80} /> <Words text={story.line} from={200} className="cs-line" />
          </h1>
          <dl className="cs-facts">
            {story.facts.map((f, i) => (
              <div key={i}>
                <dt>{f.label}</dt>
                <dd>
                  {f.href ? (
                    <Go href={f.href} className="open">
                      {f.value}
                    </Go>
                  ) : (
                    f.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </header>
        <div className="cs-cover">
          <Image src={story.cover.src} width={story.cover.width} height={story.cover.height} alt={story.cover.alt} sizes={WIDE} quality={90} priority />
        </div>
        <p className="cs-statement">{story.statement}</p>
        {story.chapters.map((c, i) => (
          <section key={i} className="cs-chapter">
            <h2 className="big">{c.title}</h2>
            {c.blocks.map((b, j) => (
              <BlockView key={j} block={b} />
            ))}
          </section>
        ))}
        <section className="cs-end">
          <h2>{story.end.title}</h2>
          <div>
            {story.end.text.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
          </div>
        </section>
      </main>
      <nav className="cs-next" aria-label="Next project">
        <Link href={`${CASE}/${next.slug}`}>
          <span className="cs-to">
            <span>Next</span>
            <strong>
              {next.name} <span className="cs-line">{next.line}</span>
            </strong>
          </span>
          <span className="cs-nextpic" style={{ aspectRatio: Math.max(1.5, next.cover.width / next.cover.height) }}>
            <Image src={next.cover.src} width={next.cover.width} height={next.cover.height} alt="" sizes={WIDE} quality={85} />
          </span>
        </Link>
      </nav>
    </CaseStage>
  );
}
