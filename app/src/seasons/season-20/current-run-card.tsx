"use client";

import { Timer } from "lucide-react";
import type { ReactNode } from "react";
import type { HideAndSeekPlayerId } from "@/components/episode/hide-and-seek/types";
import { cn } from "@/lib/utils";
import type { HidingClock } from "./game-state";
import type { HiderHand } from "./hider-hand";
import { HiderHandAccordion } from "./hider-hand-accordion";
import { formatRunTime, seasonTwentyPlayers } from "./player-data";
import type { SeasonTwentyState } from "./timeline-data";

function PlayerTile({
  children,
  details,
  label,
  players,
}: {
  children?: ReactNode;
  /** Full-width content below the player's name. */
  details?: ReactNode;
  label: "Hider" | "Seekers";
  players: readonly HideAndSeekPlayerId[];
}) {
  return (
    <div className="bg-challenge-card-paper text-challenge-card-ink dark:bg-surface dark:text-foreground grid grid-cols-[0.9rem_minmax(0,1fr)] overflow-hidden rounded-md shadow-sm">
      <div className="flex flex-col" aria-hidden="true">
        {players.map((player) => (
          <span
            key={player}
            className="min-h-0 flex-1"
            style={{ backgroundColor: seasonTwentyPlayers[player].color }}
          />
        ))}
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3.5 sm:px-5">
          <div className="min-w-0">
            <p className="font-display text-2xl leading-none font-bold tracking-tight sm:text-3xl">
              {players.map((player) => seasonTwentyPlayers[player].name).join(" + ")}
            </p>
            <p className="text-challenge-card-ink/60 dark:text-card-meta mt-1 font-heading text-sm font-bold tracking-wider uppercase">
              {label}
            </p>
          </div>
          {children}
        </div>
        {details}
      </div>
    </div>
  );
}

function HidingTime({ clock }: { clock: HidingClock | null }) {
  return (
    <div className="ml-auto text-right">
      <span className="sr-only">{clock?.label ?? "Hiding time"}</span>
      <p
        className={cn(
          "flex items-center justify-end gap-2 font-display text-2xl leading-none font-bold tabular-nums sm:text-3xl",
          (!clock || clock.lastKnown) && "text-challenge-card-ink/60 dark:text-card-meta",
        )}
      >
        <Timer className="size-5 shrink-0" aria-hidden="true" />
        {clock ? formatRunTime(clock.seconds) : "Not shown yet"}
      </p>
      {/* The caption line stays when empty so the time does not move as the clock goes live.
          The negative margin cancels the letter spacing after the last character. */}
      <p className="text-challenge-card-ink/60 dark:text-card-meta mt-1 -mr-[0.05em] min-h-lh font-heading text-sm font-bold tracking-wider uppercase">
        {clock?.lastKnown && "Last shown"}
      </p>
    </div>
  );
}

const ALERTS = {
  resting: { label: "Overnight rest", className: "border-paper/30 bg-paper/10 text-foreground" },
  endgame: {
    label: "Endgame",
    className: "border-jet-lag-yellow/70 bg-jet-lag-yellow/15 text-jet-lag-navy-blue dark:text-jet-lag-yellow",
  },
  found: { label: "Hider found", className: "border-jet-lag-red/70 bg-jet-lag-red/10 text-jet-lag-red" },
} as const;

function getAlert({ endgame, status }: SeasonTwentyState) {
  if (status === "hiding") return null;
  if (status !== "seeking") return ALERTS[status];
  return endgame ? ALERTS.endgame : null;
}

export function CurrentRunCard({
  clock,
  hand,
  state,
}: {
  clock: HidingClock | null;
  hand: HiderHand;
  state: SeasonTwentyState;
}) {
  const alert = getAlert(state);

  return (
    <section
      className="border-paper/25 bg-panel w-full overflow-hidden rounded-lg border"
      aria-labelledby="season-twenty-current-run-title"
    >
      <header className="border-paper/20 flex flex-wrap items-center justify-between gap-3 border-b p-6">
        <h2
          id="season-twenty-current-run-title"
          className="font-heading text-3xl leading-none font-bold tracking-tight uppercase"
        >
          Current Run
        </h2>
        {alert && (
          <span
            className={cn(
              "rounded-full border px-3 py-1 font-heading text-sm font-bold tracking-wider uppercase",
              alert.className,
            )}
            role="status"
          >
            {alert.label}
          </span>
        )}
      </header>

      <div className="space-y-3 p-5 sm:p-6">
        <PlayerTile
          label="Hider"
          players={[state.run.hider]}
          details={<HiderHandAccordion hand={hand} />}
        >
          {state.status !== "hiding" && <HidingTime clock={clock} />}
        </PlayerTile>
        <PlayerTile label="Seekers" players={state.run.seekers} />
      </div>
    </section>
  );
}
