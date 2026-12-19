import { seasonNineteen } from "@/data/season-19";
import { isReleasedEpisode } from "@/data/season-types";
import { compareTimestamps, createTimestampProjection } from "@/lib/timestamps";
import {
  seasonNineteenHandEvents,
  seasonNineteenTimelineBoundaries,
  type SeasonNineteenRewardCardId,
  type SeasonNineteenTeamId,
} from "./timeline-data";

const season = {
  episodes: seasonNineteen.episodes.filter(isReleasedEpisode),
};

export type TeamHands = Record<
  SeasonNineteenTeamId,
  readonly SeasonNineteenRewardCardId[]
>;

export const resolveTeamHands = createTimestampProjection({
  season,
  boundaries: seasonNineteenTimelineBoundaries.teamHands,
  project: (timestamp): TeamHands => {
    // Preserve selection order and distinguish copies with the same title.
    const held = {
      "sam-ben": new Set<SeasonNineteenRewardCardId>(),
      "adam-tom": new Set<SeasonNineteenRewardCardId>(),
    };
    for (const event of seasonNineteenHandEvents) {
      if (compareTimestamps(season, event, timestamp) > 0) break;
      const hand = held[event.team];
      if (event.kind === "kept") hand.add(event.card);
      else hand.delete(event.card);
    }
    return {
      "sam-ben": [...held["sam-ben"]],
      "adam-tom": [...held["adam-tom"]],
    };
  },
});
