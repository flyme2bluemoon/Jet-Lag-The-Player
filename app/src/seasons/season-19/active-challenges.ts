import { seasonNineteen } from "@/data/season-19";
import { isReleasedEpisode } from "@/data/season-types";
import { compareTimestamps, createTimestampProjection } from "@/lib/timestamps";
import {
  seasonNineteenChallengeEvents,
  seasonNineteenChallenges,
  type SeasonNineteenChallenge,
  type SeasonNineteenTeamId,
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

export const resolveActiveChallenges = createTimestampProjection({
  season,
  boundaries: activeChallengeEvents,
  project: (timestamp) => {
    const active = new Map<string, SeasonNineteenActiveAttempt>();

    for (const event of activeChallengeEvents) {
      if (compareTimestamps(season, event, timestamp) > 0) break;

      const key = `${event.team}:${event.challenge}`;
      if (event.kind === "attempt-started") {
        active.set(key, {
          id: event.attempt,
          team: event.team,
          challenge: seasonNineteenChallenges[event.challenge],
        });
      } else {
        active.delete(key);
      }
    }

    return [...active.values()];
  },
});
