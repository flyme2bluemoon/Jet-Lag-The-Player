import { seasonNineteen } from "@/data/season-19";
import { isReleasedEpisode } from "@/data/season-types";
import { compareTimestamps, createTimestampProjection } from "@/lib/timestamps";
import { resolveChallenge } from "./challenge-descriptions";
import {
  seasonNineteenChallengeEvents,
  challengeDescriptionChanges,
  type SeasonNineteenChallenge,
  type SeasonNineteenTeamId,
  type SeasonNineteenTimestamp,
} from "./timeline-data";

const season = {
  episodes: seasonNineteen.episodes.filter(isReleasedEpisode),
};

const attemptEvents = seasonNineteenChallengeEvents.filter(
  (event) => event.kind === "attempt-started" || event.kind === "attempt-ended",
);

// A team's immediate retry keeps the same card visible during the penalty.
// Other teams' attempts can start or end while that team waits.
const activeChallengeEvents = attemptEvents.filter((event, index) => {
  // Identifying the team before the recognition would spoil the reveal.
  if (event.attempt === "adam-tom-recognized-1") return false;
  if (event.kind !== "attempt-ended" || event.outcome !== "failed") return true;
  const next = attemptEvents.slice(index + 1).find(
    (candidate) => candidate.team === event.team && candidate.kind === "attempt-started",
  );
  return next?.challenge !== event.challenge;
});

export type SeasonNineteenActiveAttempt = {
  id: string;
  team: SeasonNineteenTeamId;
  challenge: SeasonNineteenChallenge;
};

type AttemptStart = Extract<(typeof activeChallengeEvents)[number], { kind: "attempt-started" }>;

function activeAttemptsAt(timestamp: SeasonNineteenTimestamp) {
  const active = new Map<string, AttemptStart>();
  for (const event of activeChallengeEvents) {
    if (compareTimestamps(season, event, timestamp) > 0) break;
    const key = `${event.team}:${event.challenge}`;
    if (event.kind === "attempt-started") active.set(key, event);
    else active.delete(key);
  }
  return [...active.values()];
}

// A revised graphic can precede an attempt. Only refresh attempts already on screen.
const activeDescriptionChanges = challengeDescriptionChanges.filter((change) =>
  activeAttemptsAt(change).some((attempt) => attempt.challenge === change.challenge),
);

export const resolveActiveChallenges = createTimestampProjection({
  season,
  boundaries: [...activeChallengeEvents, ...activeDescriptionChanges],
  project: (timestamp): SeasonNineteenActiveAttempt[] =>
    activeAttemptsAt(timestamp).map((event) => ({
      id: event.attempt,
      team: event.team,
      challenge: resolveChallenge(event.challenge, timestamp),
    })),
});
