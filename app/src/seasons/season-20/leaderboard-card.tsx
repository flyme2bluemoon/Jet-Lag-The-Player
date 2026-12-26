"use client";

import { Crown, Timer } from "lucide-react";
import type { ReactNode } from "react";
import type { HideAndSeekPlayerId } from "@/components/episode/hide-and-seek/types";
import { formatEpisodeLabel, formatTimestamp } from "@/lib/timestamps";
import { cn } from "@/lib/utils";
import { formatRunTime, seasonTwentyPlayers } from "./player-data";
import type { SeasonTwentyState } from "./timeline-data";

const playerIds: readonly HideAndSeekPlayerId[] = ["adam", "ben", "sam"];

function LeaderboardRow({
  children,
  player,
  rank,
  seconds,
}: {
  children?: ReactNode;
  player: HideAndSeekPlayerId;
  rank?: number;
  seconds: number;
}) {
  const { color, name } = seasonTwentyPlayers[player];

  return (
    <li className="border-paper/15 bg-paper/3.5 grid grid-cols-[0.65rem_minmax(0,1fr)] overflow-hidden rounded-lg border">
      <span aria-hidden="true" style={{ backgroundColor: color }} />
      <div className="grid grid-cols-[0.75rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
        <span className="text-card-meta font-display text-lg font-bold">{rank}</span>
        <div className="min-w-0">
          <span className="font-heading block text-lg leading-none font-bold uppercase">{name}</span>
          {children}
        </div>
        <span
          className={cn(
            "flex shrink-0 items-center gap-2 font-display text-lg font-bold tabular-nums",
            rank === undefined && "text-card-meta",
          )}
        >
          <Timer className="text-card-meta size-4" aria-hidden="true" />
          {formatRunTime(seconds)}
        </span>
      </div>
    </li>
  );
}

export function LeaderboardCard({ state }: { state: SeasonTwentyState }) {
  const scoredPlayers = new Set(state.leaderboard.map((run) => run.hider));

  return (
    <section
      className="border-paper/25 bg-panel w-full overflow-hidden rounded-lg border"
      aria-labelledby="season-twenty-leaderboard-title"
    >
      <header className="border-paper/20 flex items-center justify-between gap-4 border-b p-6">
        <h2
          id="season-twenty-leaderboard-title"
          className="font-heading text-3xl leading-none font-bold tracking-tight uppercase"
        >
          Leaderboard
        </h2>
        <Crown className="text-signal size-6" aria-hidden="true" />
      </header>

      <ol className="space-y-2 p-5 sm:p-6">
        {state.leaderboard.map((run, index) => (
          <LeaderboardRow
            key={`${run.caughtAt.episode}-${run.caughtAt.at}`}
            player={run.hider}
            rank={index + 1}
            seconds={run.totalSeconds}
          >
            <span className="text-card-meta mt-1 block text-xs">
              {run.bonusSeconds === null
                ? "Time bonuses not added yet"
                : `${formatRunTime(run.hidingSeconds)} hiding + ${formatRunTime(run.bonusSeconds)} bonus`}
            </span>
            <span className="text-card-meta mt-0.5 block text-xs">
              Found in {formatEpisodeLabel(run.caughtAt.episode)} at {formatTimestamp(run.caughtAt.at)}
            </span>
          </LeaderboardRow>
        ))}
        {playerIds.filter((player) => !scoredPlayers.has(player)).map((player) => (
          <LeaderboardRow key={player} player={player} seconds={0} />
        ))}
      </ol>
    </section>
  );
}
