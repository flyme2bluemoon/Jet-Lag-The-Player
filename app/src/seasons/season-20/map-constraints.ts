import { seasonTwenty } from "@/data/season-20";
import { circleCoordinates, playableAreaBounds, type Coordinate } from "@/lib/region-geometry";
import { createTimestampProjection } from "@/lib/timestamps";
import { events } from "./episode-records";
import { STATIONS } from "./seekers-tracker-data";
import { SEEKERS_ROUTES } from "./seekers-routes";
import { getSeasonTwentyState } from "./timeline-data";
import type { SeasonTwentyEpisodeTimestamp } from "./types";

/**
 * An answer's effect on the map. The matched area is where every listed ring
 * overlaps; the answer eliminates either that area or everything outside it.
 */
export type MapConstraint = {
  areas: readonly Coordinate[][];
  eliminates: "inside" | "outside";
};

const HIDING_ZONE_RADIUS_MILES = 0.5;

const WATER_ASK_ID = "sam-1-water";

// Episode 1 investigation board, read to whole seconds. Keep longitude first.
const THERMOMETER_50_END: Coordinate = [13 + 19 / 60 + 49 / 3600, 41 + 32 / 60 + 53 / 3600];

type Vector = [x: number, y: number, z: number];

function toVector([longitude, latitude]: Coordinate): Vector {
  const lambda = longitude * Math.PI / 180;
  const phi = latitude * Math.PI / 180;
  return [Math.cos(phi) * Math.cos(lambda), Math.cos(phi) * Math.sin(lambda), Math.sin(phi)];
}

function normalize(vector: Vector): Vector {
  const length = Math.hypot(...vector);
  return [vector[0] / length, vector[1] / length, vector[2] / length];
}

function travel(from: Vector, toward: Vector, degrees: number): Vector {
  const angle = degrees * Math.PI / 180;
  const step = (axis: 0 | 1 | 2) =>
    from[axis] * Math.cos(angle) + toward[axis] * Math.sin(angle);
  return [step(0), step(1), step(2)];
}

function toCoordinate([x, y, z]: Vector): Coordinate {
  return [Math.atan2(y, x) * 180 / Math.PI, Math.asin(z) * 180 / Math.PI];
}

/** A region, larger than Italy, of the points closer to `near` than to `far`. */
function closerTo(near: Coordinate, far: Coordinate): Coordinate[] {
  const a = toVector(near);
  const b = toVector(far);
  const middle = normalize([a[0] + b[0], a[1] + b[1], a[2] + b[2]]);
  const towardNear = normalize([a[0] - b[0], a[1] - b[1], a[2] - b[2]]);
  const alongBisector: Vector = [
    towardNear[1] * middle[2] - towardNear[2] * middle[1],
    towardNear[2] * middle[0] - towardNear[0] * middle[2],
    towardNear[0] * middle[1] - towardNear[1] * middle[0],
  ];
  // Short chords keep the straight GeoJSON segments close to the spherical bisector.
  const stepsPerDegree = 20;
  const bisector = Array.from({ length: 30 * stepsPerDegree + 1 }, (_unused, index) =>
    travel(middle, alongBisector, index / stepsPerDegree - 15),
  );

  return [
    ...bisector,
    ...bisector.toReversed().map((point) => travel(point, towardNear, 15)),
  ].map(toCoordinate);
}

function rectangle(west: number, south: number, east: number, north: number): Coordinate[] {
  return [[west, south], [east, south], [east, north], [west, north]];
}

function radar(center: Coordinate, miles: number, result: "hit" | "miss"): MapConstraint {
  return {
    areas: [circleCoordinates(center, miles)],
    eliminates: result === "hit" ? "outside" : "inside",
  };
}

function hidingZone(station: string) {
  const ring = circleCoordinates(STATIONS[station]!, HIDING_ZONE_RADIUS_MILES);
  return { ring, outline: [...ring, ring[0]!], bounds: playableAreaBounds(ring) };
}

/**
 * Answers with a boundary the evidence supports, by `askId`. The water answer
 * is a GeoJSON asset instead. Approximate weather areas are drawn separately
 * so they never eliminate locations or change the playable bounds.
 */
const MAP_CONSTRAINTS: Readonly<Record<string, MapConstraint>> = {
  // Episode 3's graphic at 26:12 names the four airports bounding the Naples
  // match. Approximate their equal-distance lines using OSM aerodrome centers.
  "ben-1-airport": {
    areas: ([
      [12.25076, 41.81508], // Rome Fiumicino
      [14.18244, 42.43129], // Abruzzo
      [15.53455, 41.43323], // Foggia Gino Lisa
      [14.90886, 40.61775], // Salerno Costa d’Amalfi
    ] satisfies Coordinate[]).map((airport) => closerTo([14.28919, 40.88395], airport)),
    eliminates: "outside",
  },
  "sam-1-thermometer-50": {
    areas: [closerTo(STATIONS["Roma Termini"]!, THERMOMETER_50_END)],
    eliminates: "inside",
  },
  "sam-1-longitude": { areas: [rectangle(14, 30, 15, 50)], eliminates: "outside" },
  "sam-1-latitude": { areas: [rectangle(5, 41, 20, 42)], eliminates: "inside" },
  // The seekers asked from a moving train, so only eliminate what a 10-mile
  // miss rules out from every point on its route.
  "sam-1-radar-10": {
    areas: SEEKERS_ROUTES["Naples → Pompei Santuario"]!
      .filter((_point, index, route) => index % 8 === 0 || index === route.length - 1)
      .map((point) => circleCoordinates(point, 10)),
    eliminates: "inside",
  },
  "adam-1-thermometer-25": {
    areas: [closerTo(STATIONS["Napoli Centrale"]!, STATIONS["Vietri sul Mare-Amalfi"]!)],
    eliminates: "inside",
  },
  "adam-1-radar-10": radar(STATIONS.Salerno!, 10, "miss"),
  "adam-1-radar-25-2": radar(STATIONS.Salerno!, 25, "hit"),
  // Episode 2, 1:10:23. The radar center is about 89 px west and 38 px north
  // of the landing on a board with a 115 px half-mile radius.
  "adam-1-radar-quarter": radar([14.47896, 40.62954], 0.25, "miss"),
};

export type InvestigationConstraints = {
  zone: ReturnType<typeof hidingZone> | null;
  constraints: readonly MapConstraint[];
  /** Also eliminate the areas whose nearest sea is not the Tyrrhenian. */
  isNearestTyrrhenian: boolean;
};

const boundaries = events
  .filter(({ askId = "", kind, runId, confirmsEndgame }, index) =>
    events[index - 1]?.runId !== runId
    || confirmsEndgame
    || (kind === "answer" && (askId in MAP_CONSTRAINTS || askId === WATER_ASK_ID)),
  )
  .map(({ timestamp }) => timestamp);

function deriveInvestigationConstraints(
  current: SeasonTwentyEpisodeTimestamp,
): InvestigationConstraints {
  const { endgame, questions, run } = getSeasonTwentyState(current);
  const answered = new Set(
    questions.filter(({ status }) => status === "answered").map(({ askId }) => askId),
  );
  const constraints = Object.entries(MAP_CONSTRAINTS)
    .filter(([askId]) => answered.has(askId))
    .map(([, constraint]) => constraint);
  const zone = endgame && run.hidingStation ? hidingZone(run.hidingStation) : null;
  if (zone) constraints.push({ areas: [zone.ring], eliminates: "outside" });

  return { zone, constraints, isNearestTyrrhenian: answered.has(WATER_ASK_ID) };
}

/** A separate projection, so the map is only rebuilt when an answer or zone reveal changes it. */
export const getInvestigationConstraints = createTimestampProjection({
  season: seasonTwenty,
  boundaries,
  project: deriveInvestigationConstraints,
});
