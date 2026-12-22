import { seasonNineteen } from "@/data/season-19";
import { isReleasedEpisode } from "@/data/season-types";
import { compareTimestamps, createTimestampProjection } from "@/lib/timestamps";
import {
  seasonNineteenPlaces,
  seasonNineteenPrefectureUnlocks,
  seasonNineteenTeamLocations,
  seasonNineteenTimelineBoundaries,
  type SeasonNineteenCoordinate,
  type SeasonNineteenPlace,
  type SeasonNineteenPlaceId,
  type SeasonNineteenTeamId,
  type SeasonNineteenTeamLocationEvent,
  type SeasonNineteenTimestamp,
  type TransitMode,
} from "./timeline-data";
import travelRoutes from "./travel-routes.json";
import railRoutes from "./rail-routes.json";
import { seasonNineteenTeamIds } from "./team-data";

const season = {
  episodes: seasonNineteen.episodes.filter(isReleasedEpisode),
};

export type TeamTrackerState = {
  team: SeasonNineteenTeamId;
  /** Prefecture the team currently occupies for outline purposes. */
  prefecture: string;
  label: string;
} & (
  | {
      kind: "stationary";
      place: SeasonNineteenPlaceId;
      coordinate: SeasonNineteenCoordinate;
    }
  | {
      kind: "in-transit";
      mode: TransitMode;
      onwardMode?: TransitMode;
      from: SeasonNineteenPlaceId;
      to: SeasonNineteenPlaceId;
      transfer?: SeasonNineteenPlaceId;
      route: readonly SeasonNineteenCoordinate[];
    }
);

export type PrefectureFill =
  | { kind: "single"; team: SeasonNineteenTeamId }
  | { kind: "striped" };

export type PrefectureUnlockState = {
  byTeam: Record<SeasonNineteenTeamId, ReadonlySet<string>>;
  fills: ReadonlyMap<string, PrefectureFill>;
};

export type TeamLocationsState = Record<SeasonNineteenTeamId, TeamTrackerState>;

/** Latest location event at or before the requested timestamp, per team. */
export const resolveTeamLocations = createTimestampProjection({
  season,
  boundaries: seasonNineteenTimelineBoundaries.teamLocations,
  project: (timestamp): TeamLocationsState => {
    const locations = {} as TeamLocationsState;
    for (const team of seasonNineteenTeamIds) {
      locations[team] = projectTeamLocation(team, timestamp);
    }
    return locations;
  },
});

/** Prefectures unlocked at or before the requested timestamp. */
export const resolvePrefectureUnlocks = createTimestampProjection({
  season,
  boundaries: seasonNineteenTimelineBoundaries.prefectureUnlocks,
  project: (timestamp): PrefectureUnlockState => {
    const byTeam = {
      "sam-ben": new Set<string>(),
      "adam-tom": new Set<string>(),
    } satisfies Record<SeasonNineteenTeamId, Set<string>>;

    for (const unlock of seasonNineteenPrefectureUnlocks) {
      if (compareTimestamps(season, unlock, timestamp) > 0) break;
      byTeam[unlock.team].add(unlock.prefecture);
    }

    const fills = new Map<string, PrefectureFill>();
    for (const team of seasonNineteenTeamIds) {
      for (const prefecture of byTeam[team]) {
        const existing = fills.get(prefecture);
        if (!existing) {
          fills.set(prefecture, { kind: "single", team });
        } else if (existing.kind === "single" && existing.team !== team) {
          fills.set(prefecture, { kind: "striped" });
        }
      }
    }

    return { byTeam, fills };
  },
});

export type TrackerBounds = [
  southwest: [longitude: number, latitude: number],
  northeast: [longitude: number, latitude: number],
];

/**
 * Smallest box containing every given tracker: a stationary team's pin, or an
 * in-transit team's whole route, so the camera keeps both endpoints in view.
 */
export function resolveTrackerBounds(
  states: readonly TeamTrackerState[],
): TrackerBounds | null {
  const coordinates = states.flatMap((state) =>
    state.kind === "stationary" ? [state.coordinate] : state.route,
  );
  const [first, ...rest] = coordinates;
  if (!first) return null;

  const bounds: TrackerBounds = [
    [first[0], first[1]],
    [first[0], first[1]],
  ];
  for (const [longitude, latitude] of rest) {
    bounds[0][0] = Math.min(bounds[0][0], longitude);
    bounds[0][1] = Math.min(bounds[0][1], latitude);
    bounds[1][0] = Math.max(bounds[1][0], longitude);
    bounds[1][1] = Math.max(bounds[1][1], latitude);
  }
  return bounds;
}

/**
 * Prefectures a team currently occupies without having unlocked them.
 * In transit, occupancy changes at a recorded crossing or on arrival.
 */
export function resolveOccupiedOutlines(
  locations: TeamLocationsState,
  unlocks: PrefectureUnlockState,
): Record<SeasonNineteenTeamId, string | null> {
  const outlines = {} as Record<SeasonNineteenTeamId, string | null>;
  for (const team of seasonNineteenTeamIds) {
    const location = locations[team];
    outlines[team] = unlocks.byTeam[team].has(location.prefecture)
      ? null
      : location.prefecture;
  }
  return outlines;
}

function projectTeamLocation(
  team: SeasonNineteenTeamId,
  timestamp: SeasonNineteenTimestamp,
): TeamTrackerState {
  const events = seasonNineteenTeamLocations[team];
  let visible: SeasonNineteenTeamLocationEvent = events[0]!;
  for (const event of events) {
    if (compareTimestamps(season, event, timestamp) > 0) break;
    visible = event;
  }
  return buildTrackerState(team, visible, timestamp);
}

function placeLabel(place: SeasonNineteenPlace) {
  return place.label ?? place.name;
}

// Rail uses MLIT sections. Other modes use OpenStreetMap directions, keyed
// by mode because the same places can be connected by different networks.
type RouteShapes = Readonly<Record<string, readonly SeasonNineteenCoordinate[]>>;
const railShapes: RouteShapes =
  railRoutes as Record<keyof typeof railRoutes, [number, number][]>;

const travelShapes: RouteShapes =
  travelRoutes as Record<keyof typeof travelRoutes, [number, number][]>;

function routeFor(mode: TransitMode, from: SeasonNineteenPlaceId, to: SeasonNineteenPlaceId) {
  const key = `${from}:${to}`;
  const route = mode === "train" || mode === "shinkansen"
    ? railShapes[key]
    : travelShapes[`${mode}:${key}`];
  if (!route) throw new Error(`Missing Season 19 ${mode} route for ${key}`);
  return route;
}

function buildTrackerState(
  team: SeasonNineteenTeamId,
  event: SeasonNineteenTeamLocationEvent,
  timestamp: SeasonNineteenTimestamp,
): TeamTrackerState {
  if (event.kind === "stationary") {
    const place = seasonNineteenPlaces[event.place];
    return {
      team,
      kind: "stationary",
      place: event.place,
      prefecture: place.prefecture,
      label: event.label ?? placeLabel(place),
      coordinate: place.coordinate,
    };
  }

  const from = seasonNineteenPlaces[event.from];
  const destination = event.onward?.to ?? event.to;
  const route = routeFor(event.mode, event.from, event.to);
  const onward = event.onward && routeFor(event.onward.mode, event.to, destination);
  const transfer = event.onward?.showTransfer ? event.to : undefined;
  const stops = [from];
  if (transfer) stops.push(seasonNineteenPlaces[transfer]);
  stops.push(seasonNineteenPlaces[destination]);

  const entry = event.prefectureEntries?.findLast(
    (crossing) => compareTimestamps(season, timestamp, crossing) >= 0,
  );
  return {
    team,
    kind: "in-transit",
    mode: event.mode,
    from: event.from,
    onwardMode: event.onward?.mode,
    to: destination,
    transfer,
    prefecture: entry?.prefecture ?? from.prefecture,
    label: stops.map(placeLabel).join(" → "),
    route: onward ? [...route, ...onward.slice(1)] : route,
  };
}
