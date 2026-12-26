import type { SeekersTrackerState } from "@/components/episode/hide-and-seek/types";
import { getHiderHand, type HiderHand } from "./hider-hand";
import { getInvestigationConstraints, type InvestigationConstraints } from "./map-constraints";
import { readRunClock } from "./run-clock";
import { getSeekersTrackerState } from "./seekers-tracker-data";
import { getSeasonTwentyState, type SeasonTwentyState } from "./timeline-data";
import type { SeasonTwentyEpisodeTimestamp } from "./types";

export type HidingClock = {
  label: string;
  seconds: number;
  /** The Episode is not showing a running clock, so this is its last reading. */
  lastKnown: boolean;
};

type SeasonTwentyGameState = {
  timeline: SeasonTwentyState;
  hand: HiderHand;
  investigation: InvestigationConstraints;
  seekersTracker: SeekersTrackerState | null;
  clock: HidingClock | null;
};

function readHidingClock(
  { run, status }: SeasonTwentyState,
  current: SeasonTwentyEpisodeTimestamp,
): HidingClock | null {
  if (status === "found" && run.durationSeconds !== undefined) {
    return { label: "Final hiding time", seconds: run.durationSeconds, lastKnown: false };
  }
  if (status === "hiding") {
    const reading = run.hideTimeRemaining.findLast(({ timestamp }) =>
      timestamp.episode === current.episode && timestamp.at <= current.at,
    );
    return reading
      ? { label: "Time left", seconds: reading.seconds, lastKnown: true }
      : null;
  }
  const reading = readRunClock(run.clockAnchors, current);
  return reading && {
    label: "Hiding time",
    seconds: reading.elapsedSeconds,
    lastKnown: reading.lastKnown,
  };
}

/** Returns the complete Season 20 Game state visible at an Episode timestamp. */
export function getSeasonTwentyGameState(
  timestamp: SeasonTwentyEpisodeTimestamp,
): SeasonTwentyGameState {
  const timeline = getSeasonTwentyState(timestamp);
  return {
    timeline,
    hand: getHiderHand(timestamp),
    investigation: getInvestigationConstraints(timestamp),
    seekersTracker: getSeekersTrackerState(timestamp),
    clock: readHidingClock(timeline, timestamp),
  };
}
