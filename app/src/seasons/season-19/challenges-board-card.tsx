"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { SeasonNineteenChallenge } from "./timeline-data";

type Selection = { challenge: SeasonNineteenChallenge; index: number };

function measureCards(board: HTMLUListElement) {
  return Array.from(
    board.querySelectorAll<HTMLElement>("[data-card-part]"),
    (element) => ({ element, rect: element.getBoundingClientRect() }),
  );
}

export function ChallengesBoardCard({
  challenges,
}: {
  challenges: readonly SeasonNineteenChallenge[];
}) {
  const titleId = useId();
  const board = useRef<HTMLUListElement>(null);
  const before = useRef<ReturnType<typeof measureCards>>([]);
  const [selection, setSelection] = useState<Selection | null>(null);

  // Keep the card being read in its slot even if playback removes it.
  const visible = [...challenges];
  const selectedId = selection?.challenge.id;
  if (selection && !visible.some((card) => card.id === selectedId)) {
    visible.splice(selection.index, 0, selection.challenge);
  }
  const selected = visible.findIndex((card) => card.id === selectedId);

  function select(next: Selection | null) {
    if (
      board.current &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      before.current = measureCards(board.current);
    }
    setSelection(next);
  }

  // Measure once on each side of a user action. Only the backgrounds scale.
  useLayoutEffect(() => {
    const previous = before.current;
    before.current = [];
    if (!previous.length || !board.current) return;
    for (const { element } of previous) {
      for (const animation of element.getAnimations()) animation.cancel();
    }
    const after = measureCards(board.current);
    for (const { element, rect } of after) {
      const from = previous.find((part) => part.element === element)?.rect;
      if (!from || !rect.width || !rect.height) continue;
      const shift = `translate(${from.x - rect.x}px, ${from.y - rect.y}px)`;
      const scale = `scale(${from.width / rect.width}, ${from.height / rect.height})`;
      const transform = shift + " " + scale;
      element.animate([{ transform }, { transform: "none" }], {
        duration: element.dataset.cardPart === "badge" ? 175 : 230,
        easing: "cubic-bezier(.2,.75,.22,1)",
      });
    }
    for (const copy of board.current.querySelectorAll("[data-card-copy]")) {
      copy.animate([{ opacity: 0 }, { opacity: 1 }], {
        delay: 110,
        duration: 100,
        fill: "backwards",
      });
    }
  }, [selection]);

  return (
    <section
      className="border-paper/25 bg-panel @container w-full overflow-hidden rounded-lg border"
      aria-labelledby={titleId}
      onKeyDown={(event) => {
        if (selection && event.key === "Escape") select(null);
      }}
    >
      <header className="border-paper/20 border-b px-6 py-4">
        <h2
          id={titleId}
          className="font-heading text-3xl leading-none font-bold tracking-tight uppercase"
        >
          Challenges Board
        </h2>
      </header>
      <ul
        ref={board}
        className={cn(
          "relative isolate m-4 grid gap-3 [--deck-height:calc(var(--rows)*11.75rem-0.75rem)] [--edge:1rem] [--rows:3] @min-[28rem]:[--edge:1.5rem] @min-[28rem]:[--rows:2] @min-[42rem]:[--rows:1]",
          selection
            ? "min-h-(--deck-height)"
            : "auto-rows-[11rem] grid-cols-2 @min-[28rem]:grid-cols-3 @min-[42rem]:grid-cols-5",
        )}
      >
        {Array.from({ length: 5 }, (_, index) => {
          const challenge = visible[index];
          const open = selected === index;
          const tucked = !!selection && !open;
          const left = index < selected;
          const distance = Math.abs(selected - index);
          const start = `calc(${index} * var(--edge))`;
          const end = `calc(${4 - index} * var(--edge))`;

          return (
            <li
              key={challenge?.id ?? `empty-${index}`}
              aria-label={challenge ? undefined : "Unrevealed challenge"}
              className={cn(
                "relative min-w-0",
                open && "z-10 grid",
                tucked && "absolute w-24",
              )}
              style={
                open
                  ? { marginLeft: start, marginRight: end }
                  : tucked
                    ? {
                        left: left ? start : undefined,
                        right: left ? undefined : end,
                        top: distance * 5,
                        height: `calc(var(--deck-height) - ${distance * 10}px)`,
                        zIndex: 5 - distance,
                      }
                    : undefined
              }
            >
              {challenge ? (
                <Button
                  type="button"
                  variant="ghost"
                  aria-expanded={open}
                  aria-label={`${challenge.title}, ${challenge.cardPulls} card pulls`}
                  aria-description={open ? challenge.description : undefined}
                  onClick={() => select(open ? null : { challenge, index })}
                  className={cn(
                    "relative w-full cursor-pointer flex-col items-center justify-start gap-2 rounded-xl border-0 p-0 whitespace-normal transition-none hover:bg-transparent aria-expanded:bg-transparent dark:hover:bg-transparent",
                    open ? "h-auto" : "h-full pt-5",
                    tucked && (left ? "items-start pl-2" : "items-end pr-2"),
                  )}
                >
                  <span
                    data-card-part="background"
                    className="border-season-19-challenge/60 bg-jet-lag-curse-purple from-season-19-challenge/30 via-season-19-challenge/10 shadow-jet-lag-curse-purple/40 group-hover/button:border-challenge-card-paper absolute inset-0 origin-top-left rounded-xl border bg-linear-to-b to-transparent shadow-md"
                  />
                  <span
                    className={cn(
                      "relative flex items-center",
                      open && "w-full gap-3 px-3 pt-3",
                    )}
                  >
                    <span
                      data-card-part="badge"
                      className="border-season-19-challenge bg-challenge-card-paper text-jet-lag-curse-purple font-display grid size-11 shrink-0 place-items-center rounded-full border-2 text-2xl leading-none font-bold shadow-md"
                    >
                      {challenge.cardPulls}
                    </span>
                    {open && (
                      <>
                        <span data-card-copy="" className="text-challenge-card-paper flex-1 text-left text-base leading-tight font-semibold">
                          {challenge.title}
                        </span>
                        <X aria-hidden="true" className="text-challenge-card-paper size-5" />
                      </>
                    )}
                  </span>
                  {open ? (
                    <span data-card-copy="" className="bg-challenge-card-paper text-challenge-card-ink relative mx-px mb-px self-stretch grow rounded-b-xl px-4 py-3 text-left text-[0.9375rem] leading-relaxed font-normal whitespace-pre-line">
                      {challenge.description}
                    </span>
                  ) : !tucked ? (
                    <span data-card-copy="" className="text-challenge-card-paper relative line-clamp-5 px-2 text-center text-sm leading-snug font-semibold text-balance wrap-anywhere">
                      {challenge.title}
                    </span>
                  ) : null}
                </Button>
              ) : tucked ? (
                <div
                  aria-hidden="true"
                  className="border-season-19-challenge/25 bg-panel h-full rounded-xl border-2 border-dashed"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="border-season-19-challenge/25 bg-season-19-challenge/5 flex h-full flex-col items-center gap-3 rounded-xl border-2 border-dashed p-3 pt-5"
                >
                  <span className="border-season-19-challenge/30 text-season-19-challenge/50 font-display grid size-11 place-items-center rounded-full border-2 border-dashed text-2xl font-bold">
                    ?
                  </span>
                  <Skeleton className="bg-season-19-challenge/15 h-3 w-full motion-reduce:animate-none" />
                  <Skeleton className="bg-season-19-challenge/15 h-3 w-2/3 motion-reduce:animate-none" />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
