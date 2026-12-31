import type {
  SeekersTrackerState,
  TrackerCoordinate,
} from "@/components/episode/hide-and-seek/types";
import { seasonTwenty } from "@/data/season-20";
import { compareTimestamps, createTimestampProjection } from "@/lib/timestamps";
import { events, getRun, playerId, required } from "./episode-records";
import { VIETRI_SEARCH } from "./vietri-search";
import { SEEKERS_ROUTES } from "./seekers-routes";
import type { SeasonTwentyEpisodeTimestamp } from "./types";

export const STATIONS: Readonly<Record<string, TrackerCoordinate>> = {
  "Narni-Amelia": [12.51975, 42.53134],
  "Roma Termini": [12.50253, 41.90058],
  "Napoli Centrale": [14.27314, 40.85302],
  "Maddaloni Inferiore": [14.3805, 41.03591],
  "Pompei Santuario": [14.50166, 40.75127],
  "Pompei Scavi Villa dei Misteri": [14.4809, 40.74879],
  Salerno: [14.77262, 40.6755],
  "Salerno Molo Manfredi": [14.752, 40.67429],
  Caserta: [14.32778, 41.06889],
  Capua: [14.2105, 41.10142],
  "Salerno Concordia": [14.76681, 40.6719],
  "Vietri sul Mare-Amalfi": [14.72808, 40.67418],
  Battipaglia: [14.98293, 40.60589],
  Positano: [14.48634, 40.62715],
};

type Movement = {
  timestamp: SeasonTwentyEpisodeTimestamp;
  label: string;
  position:
    | { kind: "point"; coordinate: TrackerCoordinate }
    | { kind: "transit"; route: readonly TrackerCoordinate[]; waypoints: [] };
};

/**
 * Seeker movements the map can follow: confirmed locations and journeys with
 * a known route. Unmapped walks keep the last confirmed location.
 */
const movements = events.flatMap<Movement>((event) => {
  const { timestamp, runId, seekersAt, players = [], from, to } = event;
  if (seekersAt) {
    return [{
      timestamp,
      label: seekersAt,
      position: {
        kind: "point",
        coordinate: required(
          STATIONS[seekersAt] ?? VIETRI_SEARCH.get(seekersAt)?.at(-1),
          `location "${seekersAt}"`,
        ),
      },
    }];
  }

  const label = `${from} → ${to}`;
  const route = SEEKERS_ROUTES[label];
  const { seekers } = getRun(runId);
  if (!route || !players.some((player) => seekers.includes(playerId(player)))) return [];
  return [{ timestamp, label, position: { kind: "transit", route, waypoints: [] } }];
});

function deriveSeekersTrackerState(
  current: SeasonTwentyEpisodeTimestamp,
): SeekersTrackerState | null {
  const index = movements.findLastIndex(({ timestamp }) =>
    compareTimestamps(seasonTwenty, timestamp, current) <= 0,
  );
  const movement = movements[index];
  if (!movement) return null;

  return {
    id: `${movement.timestamp.episode}-${movement.timestamp.at}`,
    label: movement.label,
    startedAt: movement.timestamp,
    endsAt: movements[index + 1]?.timestamp ?? null,
    ...movement.position,
  };
}

export const getSeekersTrackerState = createTimestampProjection({
  season: seasonTwenty,
  boundaries: movements.map(({ timestamp }) => timestamp),
  project: deriveSeekersTrackerState,
});
