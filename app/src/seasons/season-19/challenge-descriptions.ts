import { seasonNineteen } from "@/data/season-19";
import { compareTimestamps } from "@/lib/timestamps";
import {
  challengeDescriptionChanges,
  seasonNineteenChallenges,
  type SeasonNineteenChallenge,
  type SeasonNineteenChallengeId,
  type SeasonNineteenTimestamp,
} from "./timeline-data";

export function resolveChallenge(
  id: SeasonNineteenChallengeId,
  timestamp: SeasonNineteenTimestamp,
): SeasonNineteenChallenge {
  const original = seasonNineteenChallenges[id];
  const change = challengeDescriptionChanges.findLast(
    (entry) => entry.challenge === id && compareTimestamps(seasonNineteen, entry, timestamp) <= 0,
  );
  return change ? { ...original, description: change.description } : original;
}
