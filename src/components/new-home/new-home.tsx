import Image from "next/image";
import { Fragment, type CSSProperties } from "react";
import { BLUE, CAST, CHARACTERS, DOG, HEADS, LIME, SMILEY, castBox, characterSvg, type Box } from "./characters";
import { CORNERS, DRAWINGS, HUES, LAKE, lakeAt, link, type HomeContent, type Project, type Strength } from "./content";
import { Bar, Go } from "./bar";
import { HomeStage } from "./home-stage";
import { TrustDemo } from "./trust-demo";
import "./new-home.css";
import "./type.css";
import "./motion.css";

const html = (who: number, box: Box) => ({ __html: characterSvg(who, box) });
const lake = (sheet: string, place: number) => ({ backgroundImage: `url(${sheet})`, backgroundPosition: lakeAt(place) });

/** Words that rise in one after another. CSS only, so the opening never waits for a script. */
function Rise({ text, from, at = 0 }: { text: string; from: number; at?: number }) {
  return text.split(" ").map((word, i) => (
    <span key={i}>
      {i > 0 && " "}
      <span className="rise" style={{ animationDelay: `${from + (at + i) * 32}ms` }}>
        {word}
      </span>
    </span>
  ));
}

/** The words before the last one. The last one stays on the same line as its drawing. */
const split = (text: string) => {
  const words = text.split(" ");
  return { start: words.slice(0, -1).join(" "), last: words[words.length - 1], count: words.length };
};

const More = ({ to }: { to: Strength["link"] }) =>
  to && (
    <Go className="open" href={link(to.href)}>
      {to.name}
    </Go>
  );

/** `look` is the picture shape of a place on the page, so projects can trade places. */
function Case({ work, look, sizes, thumb, first }: { work: Project; look: "aiwork" | "careeredge" | "dara" | "jet"; sizes: string; thumb: string; first?: boolean }) {
  const { name, slides } = work;
  return (
    <article className={`case k-${look}${first ? " first" : ""}`}>
      <div className="stage">
        <div className="perch">
          {first && <span className="face down" data-face={BLUE} data-vb="0 0 190 160" dangerouslySetInnerHTML={html(BLUE, [0, 0, 190, 160])} />}
          <Go className="hang" href={link(work.href)} aria-label={`Open ${name}`}>
            <div className={`pic w-${look}`} style={work.ground ? { background: work.ground } : undefined}>
              {slides.map((s, i) => (
                <Image
                  key={i}
                  src={s.src}
                  width={s.width}
                  height={s.height}
                  alt={s.alt}
                  sizes={sizes}
                  quality={90}
                  priority={first && i === 0}
                  className={`slide${i ? "" : " on"}${s.whole ? " whole" : ""}`}
                  aria-hidden={i > 0}
                />
              ))}
            </div>
          </Go>
        </div>
        {slides.length > 1 && (
          <div className="shots thumbs">
            {slides.map((s, i) => (
              <button key={i} type="button" aria-label={`Show ${s.label}`} aria-pressed={i === 0} style={{ "--i": i } as CSSProperties}>
                <Image src={s.src} width={s.width} height={s.height} alt="" sizes={thumb} />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="cap">
        <h3>
          {name} <span className="g">{work.kind}</span>
        </h3>
        <p>{work.line}</p>
        {slides.some((s) => s.line) && (
          <p className="now-showing" aria-live="polite">
            {slides.map((s, i) => (
              <span key={i} className={i ? undefined : "on"} aria-hidden={i > 0}>
                {s.label !== name && <b>{s.label}</b>} {s.line}
              </span>
            ))}
          </p>
        )}
        <Go className="open" href={link(work.href)}>
          {work.more}
        </Go>
      </div>
    </article>
  );
}

function Hero({ intro }: { intro: HomeContent["intro"] }) {
  const [one, two] = intro.title;
  const end = split(two);
  const lines = intro.lines.map(split);
  // Each word waits for the ones before it, across the whole line.
  const at = (line: number) => lines.slice(0, line).reduce((sum, l) => sum + l.count, 0);
  const drawings = [
    <button key="lake" type="button" className="mini" aria-label="Show another drawing I colored">
      <i style={lake(LAKE.smallLines, 27)} />
      <i className="ink" style={lake(LAKE.smallColor, 27)} />
    </button>,
    <button
      key="dog"
      type="button"
      className="face bit pet"
      data-face={DOG}
      data-vb="-40 -8 350 260"
      aria-label="Pet the dog"
      dangerouslySetInnerHTML={html(DOG, [-40, -8, 350, 260])}
    />,
    <span key="smiley" className="face bit" data-face={SMILEY} data-vb="-10 -6 256 237" dangerouslySetInnerHTML={html(SMILEY, [-10, -6, 256, 237])} />,
  ];
  return (
    <section className="intro">
      <div className="id">
        <Image className="face0" src={intro.picture.src} width={48} height={48} alt={intro.picture.alt} priority />
        <p>
          <b>{intro.name}</b>
          {intro.role}, <span className="nb">{intro.place}</span>
        </p>
      </div>
      <h1>
        <Rise text={one} from={120} />
        <br /> {end.start && <Rise text={end.start} from={120} at={split(one).count} />}{" "}
        <span className="nb">
          <span className="many">
            {/* The others step out beside the word, then duck and leave one. */}
            <span className="crowd" aria-hidden="true">
              {[1, 2, 3, 6].map((head, i) => (
                <i key={head} style={{ "--i": i } as CSSProperties} dangerouslySetInnerHTML={html(HEADS[head][0], HEADS[head][1])} />
              ))}
            </span>
            <Rise text={end.last} from={120} at={split(one).count + end.count - 1} />
          </span>
          <button type="button" className="who" aria-label="Meet another one" dangerouslySetInnerHTML={html(...HEADS[0])} />
        </span>
      </h1>
      <p className="sup">
        {lines.map((l, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            {l.start && <Rise text={l.start} from={480} at={at(i)} />}{" "}
            <span className="nb">
              <Rise text={l.last} from={480} at={at(i) + l.count - 1} />
              {drawings[i]}
            </span>
          </Fragment>
        ))}
      </p>
    </section>
  );
}

function Work({ work }: { work: HomeContent["work"] }) {
  return (
    <section id="work">
      <h2 className="big first">
        <Rise text={work.title} from={760} />
      </h2>
      <Case work={work.first} look="aiwork" first sizes="(max-width: 1239px) 100vw, 998px" thumb="182px" />
      <div className="pair">
        <Case work={work.pair[0]} look="careeredge" sizes="(max-width: 760px) 100vw, 584px" thumb="110px" />
        <Case work={work.pair[1]} look="dara" sizes="(max-width: 760px) 100vw, 660px" thumb="110px" />
      </div>
      <div className="pair rest">
        <Case work={work.wide} look="jet" sizes="(max-width: 760px) 100vw, 780px" thumb="186px" />
        <div className="fours">
          {work.small.map((w) => (
            <article key={w.id}>
              <Go className="hang" href={link(w.href)} aria-label={`Open ${w.name}`}>
                <div className={`pic w-${w.id}`}>
                  <Image src={w.cover.src} width={w.cover.width} height={w.cover.height} alt={w.cover.alt} sizes="(max-width: 760px) 50vw, 360px" />
                </div>
              </Go>
              <h3>
                {w.name} <span className="g">{w.kind}</span>
              </h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Visuals({ visuals, industries }: Pick<HomeContent, "visuals" | "industries">) {
  return (
    <section id="visuals">
      <h2 className="mid">{visuals.title}</h2>
      <div className="gal">
        {visuals.items.map((v) => (
          <button key={v.id} type="button" className="shot" id={`v-${v.id}`} data-n={v.name} data-full={v.src} aria-label={`See ${v.alt}`}>
            <Image src={v.src} width={v.width} height={v.height} alt="" sizes="(max-width: 760px) 50vw, 240px" />
          </button>
        ))}
        <div className="look gone" role="group" aria-label="Picture">
          <button type="button" className="zoomed" aria-label="Close picture">
            {/* eslint-disable-next-line @next/next/no-img-element -- filled in when a picture opens */}
            <img alt="" />
          </button>
          <div className="tools">
            <p aria-live="polite" />
            <button type="button" data-d="-1">
              Previous
            </button>
            <button type="button" data-d="1">
              Next
            </button>
            <button type="button" className="shut2">
              Close
            </button>
          </div>
        </div>
      </div>
      <div className="ind">
        <h2>{industries.title}</h2>
        <dl>
          {industries.items.map((industry, i) => (
            <div key={i}>
              <dt>{industry.name}</dt>
              <dd>
                {industry.work.map((w, j) => (
                  <Go key={j} className="go1" href={link(w.href)} data-peek={w.peek}>
                    {w.name}
                  </Go>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        {/* eslint-disable-next-line @next/next/no-img-element -- filled in on hover */}
        <img className="peek" alt="" />
      </div>
    </section>
  );
}

function Kit() {
  return (
    <div className="kit">
      <div className="dials">
        <div role="group" aria-label="Color" className="hues">
          {HUES.map((h, i) => (
            <button key={h.name} type="button" data-hue={h.hue} data-ink={h.ink} aria-label={h.name} aria-pressed={i === 0} style={{ background: h.hue }} />
          ))}
        </div>
        <div role="group" aria-label="Corners" className="corners">
          {CORNERS.map((c, i) => (
            <button key={c.name} type="button" data-r={c.radius} aria-pressed={i === 1}>
              {c.name}
            </button>
          ))}
        </div>
      </div>
      <div className="parts" aria-hidden="true">
        <div className="p tabs">
          <b className="fill">Drawings</b>
          <b>Pets</b>
          <b>Work</b>
        </div>
        <div className="p card">
          <i style={lake(LAKE.smallColor, 24)} />
          <div>
            <strong>Warmest wishes</strong>
            <em>Colored in Lake</em>
          </div>
          <s className="fill tick" />
        </div>
        <div className="p field">
          <em>Name</em>
          <span>
            Deron
            <u />
          </span>
        </div>
        <div className="p go">
          <b className="fill">Save drawing</b>
          <b className="line2">Not now</b>
        </div>
      </div>
    </div>
  );
}

function About({ strengths }: { strengths: HomeContent["strengths"] }) {
  const { check, build, plan, reach } = strengths;
  return (
    <section id="about" className="chap">
      <h2 className="big">{strengths.title}</h2>
      <p className="under">{strengths.line}</p>
      <article className="sys trust">
        <div>
          <h3>{check.title}</h3>
          <p>{check.text}</p>
          <More to={check.link} />
        </div>
        <TrustDemo />
      </article>
      <article className="sys make">
        <div>
          <h3>{build.title}</h3>
          <p>{build.text}</p>
          <More to={build.link} />
        </div>
        <Kit />
      </article>
      <div className="pair two2">
        <article>
          <div className="show">
            <div className="paper" aria-hidden="true">
              <div className="long">
                {Array.from({ length: 13 }, (_, i) => (
                  <i key={i} />
                ))}
              </div>
              <svg viewBox="0 0 60 20">
                <path d="M2 10H56M48 3l8 7-8 7" fill="none" stroke="#161514" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="short">
                <b />
                <b />
                <b />
              </div>
            </div>
          </div>
          <h3>{plan.title}</h3>
          <p>{plan.text}</p>
          <More to={plan.link} />
        </article>
        <article id="mimiq">
          <div className="show web">
            <Image src={reach.picture.src} width={reach.picture.width} height={reach.picture.height} alt={reach.picture.alt} sizes="(max-width: 760px) 100vw, 584px" quality={90} />
          </div>
          <h3>{reach.title}</h3>
          <p>{reach.text}</p>
          <More to={reach.link} />
        </article>
      </div>
    </section>
  );
}

function People({ people }: { people: HomeContent["people"] }) {
  return (
    <section id="people" className="chap">
      <h2 className="big">{people.title}</h2>
      <div className="study">
        <div className="lead2">
          <h3>{people.lead.title}</h3>
          <p>{people.lead.text}</p>
        </div>
        <div className="read">
          <span className="eyes" data-face={LIME} data-vb="0 0 230 230" dangerouslySetInnerHTML={html(LIME, [0, 0, 230, 230])} />
          <p>{people.read}</p>
        </div>
      </div>
    </section>
  );
}

function Wall({ wall }: { wall: HomeContent["wall"] }) {
  return (
    <section id="wall" className="wall" aria-label="What people say">
      <div className="glow" />
      <div className="words">
        {wall.words.map((w, i) => (
          <blockquote key={i} className={`q${i + 1}`}>
            <p>{w.quote}</p>
            <footer>
              <b>{w.name}</b>
              {w.from}
            </footer>
          </blockquote>
        ))}
      </div>
      <div className="frame">
        <button type="button" className="ask">
          {wall.ask}
        </button>
        <div className="write gone">
          <label>
            Your words
            <textarea rows={5} maxLength={140} />
          </label>
          <label>
            Your name
            <input type="text" autoComplete="off" maxLength={40} />
          </label>
          <p className="err" role="alert" />
          <button type="button" className="put">
            Hang it
          </button>
        </div>
        <div className="hung gone" tabIndex={-1}>
          <p />
          <footer />
          <button type="button" className="off">
            Take it down
          </button>
        </div>
      </div>
    </section>
  );
}

function Lake({ title }: { title: string }) {
  return (
    <section className="sec lk">
      <h2>{title}</h2>
      <p className="hint" aria-live="polite">
        Color one in.
      </p>
      <div className="tiles">
        {DRAWINGS.map(({ place, done }, i) => (
          <button
            key={place}
            type="button"
            className="tile"
            data-k={place}
            data-done={done || undefined}
            aria-label={`Color in drawing ${i + 1}`}
            aria-pressed={done}
            style={{ backgroundPosition: lakeAt(place) }}
          />
        ))}
      </div>
    </section>
  );
}

function Contact({ contact }: { contact: HomeContent["contact"] }) {
  return (
    <footer className="hello" id="email">
      <h2>{contact.title}</h2>
      <nav aria-label="Contact">
        {contact.links.map((c, i) => (
          <Go key={i} href={link(c.href)}>
            {c.name}
          </Go>
        ))}
      </nav>
      <p className="talk" aria-live="polite">
        {CHARACTERS[DOG].says}
      </p>
      <div className="cast">
        {CAST.map(([who, ratio]) => (
          <button
            key={who}
            type="button"
            className={`c${who}${who === DOG ? " on" : ""}`}
            data-face={who}
            data-vb={castBox(who, ratio).join(" ")}
            aria-label={CHARACTERS[who].says}
            dangerouslySetInnerHTML={html(who, castBox(who, ratio))}
          />
        ))}
      </div>
    </footer>
  );
}

export function NewHome({ home }: { home: HomeContent }) {
  return (
    <HomeStage>
      <Bar me={home.intro} />
      <main className="home">
        <Hero intro={home.intro} />
        <Work work={home.work} />
        <Visuals visuals={home.visuals} industries={home.industries} />
        <About strengths={home.strengths} />
        <People people={home.people} />
        <Wall wall={home.wall} />
        <Lake title={home.lake.title} />
      </main>
      <Contact contact={home.contact} />
    </HomeStage>
  );
}
