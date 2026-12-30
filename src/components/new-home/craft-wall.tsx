"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type CSSProperties, type TouchEvent } from "react";
import { getVideoEmbedUrl } from "@/lib/media-url";
import type { Piece, Shelf } from "./craft-shelves";
import { SETTLE } from "./moves";

const Lottie = dynamic(() => import("@/components/v2/shared/lottie-player").then((m) => m.LottiePlayer), { ssr: false });

/** Old pieces can lack a size. The picture then takes its own shape once it loads. */
const size = (p: Piece) => ({ width: p.width || 1200, height: p.height || 900 });
const moves = (p: Piece) => (p.video ? "Video" : p.lottie ? "Animation" : "");

/** `small` is the picture already on the wall. It holds the place, so nothing is blank while the large one loads. */
function Big({ piece, small }: { piece: Piece; small?: HTMLImageElement | null }) {
  if (piece.lottie) return <Lottie src={piece.lottie} className="vw-move" />;
  if (piece.video) {
    const embed = getVideoEmbedUrl(piece.video);
    return embed ? (
      <iframe className="vw-move" src={embed} title={piece.title} allow="autoplay; fullscreen; picture-in-picture" />
    ) : (
      <video className="vw-move" src={piece.video} poster={piece.image || undefined} controls autoPlay muted playsInline />
    );
  }
  const { width, height } = size(piece);
  const shape = piece.width && piece.height ? width / height : small?.naturalWidth ? small.naturalWidth / small.naturalHeight : width / height;
  return (
    <Image
      key={piece.image}
      src={piece.image}
      width={width}
      height={height}
      alt={piece.title}
      sizes="(max-width: 760px) 100vw, 1200px"
      quality={90}
      priority
      style={{ "--shape": shape, backgroundImage: small ? `url("${small.currentSrc || small.src}")` : undefined } as CSSProperties}
    />
  );
}

export function CraftWall({ shelves }: { shelves: Shelf[] }) {
  const all = shelves.flatMap((s) => s.pieces);
  const [at, setAt] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const shut = useRef<HTMLButtonElement>(null);
  const touch = useRef(0);
  const open = at !== null;
  const step = (by: number) => setAt((n) => (n === null ? n : (n + by + all.length) % all.length));

  useEffect(() => {
    const box = dialog.current;
    if (!open || !box || box.open) return;
    box.showModal();
    shut.current?.focus();
    // The picture grows out of the one that was pressed.
    const small = buttons.current[at]?.querySelector("img")?.getBoundingClientRect();
    const big = (stage.current?.firstElementChild ?? stage.current)?.getBoundingClientRect();
    if (!small || !big || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    stage.current?.animate(
      [
        {
          transform: `translate(${small.left + small.width / 2 - big.left - big.width / 2}px, ${small.top + small.height / 2 - big.top - big.height / 2}px) scale(${Math.max(small.width / big.width, small.height / big.height)})`,
        },
        { transform: "none" },
      ],
      { duration: 420, easing: SETTLE },
    );
  }, [open, at]);

  const closed = () => {
    if (at !== null) buttons.current[at]?.focus();
    setAt(null);
  };
  const swipe = (e: TouchEvent) => {
    const by = e.changedTouches[0].clientX - touch.current;
    if (Math.abs(by) > 48) step(by < 0 ? 1 : -1);
  };

  let n = -1;
  return (
    <>
      {shelves.map((shelf, s) => (
        <section key={s} className={`cw cw-${shelf.look}`} aria-label={shelf.title || "Pictures"}>
          {shelves.length > 1 && shelf.title && <h2>{shelf.title}</h2>}
          <div className="cw-wall">
            {shelf.pieces.map((p) => {
              const i = ++n;
              return (
                <button key={i} type="button" className="cw-piece" data-in ref={(el) => void (buttons.current[i] = el)} onClick={() => setAt(i)} aria-label={`See ${p.title}`}>
                  <span className="cw-pic">
                    {p.image ? (
                      <Image src={p.image} {...size(p)} alt="" sizes="(max-width: 760px) 100vw, 400px" priority={i < 2} />
                    ) : (
                      <span className="cw-blank" />
                    )}
                    {moves(p) && <span className="cw-play">{moves(p)}</span>}
                  </span>
                  <span className="cw-cap">
                    <b>{p.title}</b> <span>{p.kind}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
      <dialog
        ref={dialog}
        className="vw"
        aria-label="Picture"
        onClose={closed}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        onTouchStart={(e) => void (touch.current = e.touches[0].clientX)}
        onTouchEnd={swipe}
      >
        {at !== null && (
          <>
            {/* A press on the space around the picture closes it. */}
            <div className="vw-stage" ref={stage} onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}>
              <Big piece={all[at]} small={buttons.current[at]?.querySelector("img")} />
            </div>
            <div className="vw-foot">
              <p aria-live="polite">
                <b>{all[at].title}</b> <span>{[all[at].kind, all[at].note].filter(Boolean).join(". ")}</span>
              </p>
              <div className="vw-tools">
                <button type="button" onClick={() => step(-1)}>
                  Previous
                </button>
                <button type="button" onClick={() => step(1)}>
                  Next
                </button>
                <button type="button" ref={shut} onClick={() => dialog.current?.close()}>
                  Close
                </button>
              </div>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
