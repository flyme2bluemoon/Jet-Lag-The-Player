"use client";

import { useState } from "react";
import { DashboardGrid } from "@/components/episode/dashboard-grid";
import type { EpisodeDashboardProps } from "@/components/episode/types";
import { YouTubePlayer } from "@/components/episode/youtube-player";
import { seasonTwenty } from "@/data/season-20";
import { CurrentRunCard } from "./current-run-card";
import { getSeasonTwentyGameState } from "./game-state";
import { HiderHandCard } from "./hider-hand-card";
import { InvestigationBookCard } from "./investigation-book-card";
import { LeaderboardCard } from "./leaderboard-card";

const WIDE_COLUMN_RATIO = [0.9, 0.95, 1.35] as const;

export function SeasonTwentyDashboard({ episodeSlug, label, title, videoId }: EpisodeDashboardProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const episode = seasonTwenty.episodes.find(({ slug }) => slug === episodeSlug);

  if (!episode) {
    throw new RangeError(`Episode "${episodeSlug}" does not belong to Season 20.`);
  }

  const { clock, hand, investigation, seekersTracker, timeline } = getSeasonTwentyGameState({
    episode: episode.slug,
    at: currentTime,
  });

  return (
    <DashboardGrid
      middleStack="left"
      wideBreakpoint="xl"
      wideColumnRatio={WIDE_COLUMN_RATIO}
      video={(
        <YouTubePlayer
          label={label}
          title={title}
          videoId={videoId}
          onTimeChange={setCurrentTime}
        />
      )}
      left={<CurrentRunCard clock={clock} state={timeline} />}
      middle={(
        <>
          <HiderHandCard hand={hand} hider={timeline.run.hider} />
          <LeaderboardCard state={timeline} />
        </>
      )}
      right={(
        <InvestigationBookCard
          investigation={investigation}
          seekersTrackerState={seekersTracker}
          state={timeline}
        />
      )}
    />
  );
}
