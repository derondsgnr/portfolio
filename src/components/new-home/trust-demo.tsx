"use client";

import { useRef, useState } from "react";

/** Made-up alerts. The third one uses whatever the visitor taught it on the first. */
const KINDS = ["Client pay", "A gift", "My own money"] as const;
const COSTS = ["Transport", "Food", "Work tools"] as const;

type Step = { sum: string; who: string; guess: string; sure: 1 | 2 | 3; choices: readonly string[] };

const FIRST: Step = { sum: "₦180,000 in", who: "Kemi Studio", guess: "Client pay", sure: 2, choices: KINDS };
const SECOND: Step = { sum: "₦24,500 out", who: "Fuel Stop", guess: "Transport", sure: 1, choices: COSTS };
const SURE = { 1: "I am not sure", 2: "I am fairly sure", 3: "I am sure" };

export function TrustDemo() {
  const [at, setAt] = useState(0);
  const [choosing, setChoosing] = useState(false);
  const [taught, setTaught] = useState("Client pay");
  const card = useRef<HTMLDivElement>(null);

  const step: Step = at === 0 ? FIRST : at === 1 ? SECOND : { sum: "₦95,000 in", who: "Kemi Studio", guess: taught, sure: 3, choices: KINDS };
  // The pressed button goes away, so focus moves to the card and keyboard users keep their place.
  const move = (change: () => void) => {
    change();
    card.current?.focus({ preventScroll: true });
  };
  const answer = (kind: string) =>
    move(() => {
      if (at === 0) setTaught(kind);
      setChoosing(false);
      setAt((n) => n + 1);
    });
  const again = () => move(() => (setAt(0), setTaught("Client pay")));

  return (
    <div className="demo">
      <div className="alert" ref={card} tabIndex={-1} role="group" aria-label="Try it: an AI that asks first" aria-live="polite">
        <div key={at} data-step>
          <p className="from">Bank alert, {step.who}</p>
          <p className="sum">{step.sum}</p>
          <div className="guess">
            <p>
              {at === 2 ? "Filed as " : "This looks like "}
              <b>{step.guess.toLowerCase()}</b>.{at === 2 && " You told me last time."}
            </p>
            <p className="sure">
              {[1, 2, 3].map((n) => (
                <i key={n} className={n <= step.sure ? "full" : undefined} />
              ))}
              <span>{SURE[step.sure]}</span>
            </p>
          </div>
        </div>
        <div className="acts">
          {at === 2 ? (
            <button type="button" onClick={again}>
              Start again
            </button>
          ) : choosing ? (
            step.choices.map((kind) => (
              <button key={kind} type="button" onClick={() => answer(kind)}>
                {kind}
              </button>
            ))
          ) : (
            <>
              <button type="button" className="yes" onClick={() => answer(step.guess)}>
                Yes, it is
              </button>
              <button type="button" onClick={() => move(() => setChoosing(true))}>
                Change it
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
