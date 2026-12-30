"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Go } from "./bar";
import { link, type HomeContent } from "./content";

/** Two ways to do one thing. The visitor flips between them, so the reason shows without being explained. */
function Flip({ name, sides, on, onFlip, children, says }: { name: string; sides: [string, string]; on: number; onFlip: (side: number) => void; children: ReactNode; says: string }) {
  return (
    <div className="try">
      <div className="flip" role="group" aria-label={name}>
        {sides.map((side, i) => (
          <button key={side} type="button" aria-pressed={on === i} onClick={() => onFlip(i)}>
            {side}
          </button>
        ))}
      </div>
      <div className="try-in">{children}</div>
      <p className="says" aria-live="polite">
        {says}
      </p>
    </div>
  );
}

/** A made-up trip that does not pay. The driver finds out before or after saying yes. */
function RideDemo() {
  const [shown, setShown] = useState(0);
  const [did, setDid] = useState<"" | "accept" | "drop">("");
  const card = useRef<HTMLDivElement>(null);
  // The pressed button goes away, so focus moves to the card and keyboard users keep their place.
  const act = (next: typeof did) => {
    setDid(next);
    card.current?.focus({ preventScroll: true });
  };
  const known = shown === 1 || did !== "";
  const says = shown
    ? { "": "The driver sees the destination and the pay first.", accept: "The driver knew the pay and said yes.", drop: "The driver said no before the rider had to wait." }[did]
    : { "": "The driver sees the destination and the pay after accepting.", accept: "Now the driver sees that it is far and pays little.", drop: "The rider waited for nothing, and starts again." }[did];
  return (
    <Flip name="What the driver sees" sides={["Destination hidden", "Destination shown"]} on={shown} onFlip={(side) => (setShown(side), setDid(""))} says={says}>
      <div className="slip" ref={card} tabIndex={-1} role="group" aria-label="Try it: a ride request">
        <p className="from">New ride request</p>
        <p className="sum">{known ? "₦1,100" : <span className="veil">Pay hidden</span>}</p>
        <dl className="legs">
          <div>
            <dt>Pickup</dt>
            <dd>Yaba, 4 min away</dd>
          </div>
          <div>
            <dt>Going to</dt>
            <dd>{known ? "Ajah, 29 km" : <span className="veil">Hidden</span>}</dd>
          </div>
        </dl>
        <div className="acts">
          {did === "" ? (
            <>
              <button type="button" className="yes" onClick={() => act("accept")}>
                Accept
              </button>
              <button type="button" onClick={() => act("drop")} hidden={!shown}>
                Skip
              </button>
            </>
          ) : !shown && did === "accept" ? (
            <button type="button" className="yes" onClick={() => act("drop")}>
              Cancel the trip
            </button>
          ) : (
            <button type="button" onClick={() => act("")}>
              Start again
            </button>
          )}
        </div>
      </div>
    </Flip>
  );
}

/** The real tabs of the Urban driver app, before and after. */
const TABS = [
  ["Home", "Request", "Trips", "Records", "Settings"],
  ["Home", "Request", "Trips", "Account"],
];
const STEPS = ["Request", "Trip", "History"];

function TripDemo() {
  const [after, setAfter] = useState(0);
  return (
    <Flip
      name="The driver app"
      sides={["Before", "After"]}
      on={after}
      onFlip={setAfter}
      says={after ? "One trip that moves forward. It goes to history when it is done." : "The same trip, in three places. Which one do you open?"}
    >
      <div className="phone" data-after={after || undefined}>
        <div className="trips">
          {STEPS.map((step, i) => (
            <div key={step} className="leg">
              <b>{after ? step : ["Request", "Trips", "Records"][i]}</b>
              <span>Abuja to Lagos</span>
            </div>
          ))}
        </div>
        <ul className="tabbar" aria-label="Tabs in the app">
          {TABS[after].map((tab) => (
            <li key={tab} className={["Request", "Trips", "Records"].includes(tab) ? "hot" : undefined}>
              {tab}
            </li>
          ))}
        </ul>
      </div>
    </Flip>
  );
}

/** What a job seeker sees in CareerEdge. */
const DAILY = ["Roadmap", "Resume", "Jobs", "Sessions", "Messages", "More"];

function MenuDemo() {
  const [chosen, setChosen] = useState(0);
  return (
    <Flip
      name="The CareerEdge menu"
      sides={["My first idea", "What we chose"]}
      on={chosen}
      onFlip={setChosen}
      says={chosen ? "You can see where to go. Sophia is there if you want her." : "You have to know what to ask, and trust an AI with it."}
    >
      <div className="window">
        <p className="from">CareerEdge</p>
        {chosen === 1 && (
          <ul className="menu" aria-label="Menu">
            {DAILY.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
        <p className={chosen ? "sophia" : "sophia alone"}>
          <i aria-hidden="true" />
          Ask Sophia
        </p>
      </div>
    </Flip>
  );
}

const DEMOS = { ride: RideDemo, trip: TripDemo, menu: MenuDemo };
const ORDER = ["ride", "trip", "menu"] as const;

export function Thinking({ thinking }: { thinking: HomeContent["thinking"] }) {
  const [open, setOpen] = useState<(typeof ORDER)[number]>("ride");
  // On a phone the open one closes above the one you pressed. This keeps your finger on the same words.
  const held = useRef<{ el: HTMLElement; top: number } | null>(null);
  useLayoutEffect(() => {
    if (!held.current) return;
    const { el, top } = held.current;
    held.current = null;
    if (matchMedia("(max-width: 999px)").matches) window.scrollBy({ top: el.getBoundingClientRect().top - top, behavior: "instant" });
  }, [open]);

  return (
    <section id="thinking" className="chap">
      <h2 className="big">{thinking.title}</h2>
      <div className="why">
        {ORDER.map((key) => {
          const { title, text, link: to } = thinking[key];
          const on = key === open;
          const Demo = DEMOS[key];
          return (
            <article key={key} className={on ? "on" : undefined}>
              <div className="claim">
                <h3>
                  <button
                    type="button"
                    aria-expanded={on}
                    aria-controls={`why-${key}`}
                    onClick={(e) => {
                      held.current = { el: e.currentTarget, top: e.currentTarget.getBoundingClientRect().top };
                      setOpen(key);
                    }}
                  >
                    {title}
                  </button>
                </h3>
                <div id={`why-${key}`} hidden={!on}>
                  <p>{text}</p>
                  {to && (
                    <Go className="open" href={link(to.href)}>
                      {to.name}
                    </Go>
                  )}
                </div>
              </div>
              {on && <Demo />}
            </article>
          );
        })}
      </div>
    </section>
  );
}
