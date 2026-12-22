"use client";

import { useState } from "react";
import { seasonNineteen } from "@/data/season-19";
import { isReleasedEpisode } from "@/data/season-types";
import { ActiveChallengeCard } from "./active-challenge-card";
import { resolveActiveChallenges } from "./active-challenges";
import { ChallengesBoardCard } from "./challenges-board-card";
import { resolveChallengesBoard } from "./challenges-board";
import { DashboardGrid } from "@/components/episode/dashboard-grid";
import type { EpisodeDashboardProps } from "@/components/episode/types";
import { YouTubePlayer } from "@/components/episode/youtube-player";
import { resolveTeamHands } from "./team-hands";
import { TeamHandsCard } from "./team-hands-card";
import { GameBoardCard } from "./game-board-card";
import {
  resolvePrefectureUnlocks,
  resolveTeamLocations,
} from "./game-board";

// The video spans both left tracks. Shift 1/12 of the wide grid from the sidebar.
const extraWidth = (1 + 1.15 + 1) / 12;
const WIDE_COLUMN_RATIO = [1, 1.15 + extraWidth, 1 - extraWidth] as const;

export function SeasonNineteenDashboard({
  episodeSlug,
  label,
  title,
  videoId,
}: EpisodeDashboardProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const episode = seasonNineteen.episodes
    .filter(isReleasedEpisode)
    .find((candidate) => candidate.slug === episodeSlug);
  if (!episode)
    throw new RangeError(`Unknown Season 19 episode: ${episodeSlug}`);
  const timestamp = { episode: episode.slug, at: currentTime };
  const challenges = resolveChallengesBoard(timestamp);
  const hands = resolveTeamHands(timestamp);
  const activeAttempts = resolveActiveChallenges(timestamp);
  const locations = resolveTeamLocations(timestamp);
  const unlocks = resolvePrefectureUnlocks(timestamp);

  return (
    <DashboardGrid
      className="lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]"
      wideColumnRatio={WIDE_COLUMN_RATIO}
      video={
        <>
          <YouTubePlayer
            label={label}
            title={title}
            videoId={videoId}
            onTimeChange={setCurrentTime}
          />
          <ChallengesBoardCard challenges={challenges} />
          <TeamHandsCard hands={hands} />
        </>
      }
      left={null}
      middle={null}
      right={
        <>
          {activeAttempts.map((attempt) => (
            <ActiveChallengeCard
              key={`${attempt.team}:${attempt.challenge.id}`}
              attempt={attempt}
            />
          ))}
          <GameBoardCard locations={locations} unlocks={unlocks} />
        </>
      }
    />
  );
}
