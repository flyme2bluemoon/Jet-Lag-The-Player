import type * as GeoJSON from "geojson";
import {
  playableAreaBounds,
  polygonsFromBoundaryRings,
  regionBoundaryRings,
  ringArea,
  type BoundaryPolygon,
  type Coordinate,
} from "@/lib/region-geometry";
import type { MapConstraint } from "./map-constraints";

const MINIMUM_RING_AREA = 1e-8;

/**
 * Combines every answer into one shape, because overlapping translucent
 * polygons would darken each other. Also returns the bounds of what remains.
 */
export function getEliminatedArea(
  outlines: Coordinate[][],
  constraints: readonly MapConstraint[],
) {
  if (constraints.length === 0) {
    return { eliminatedArea: null, playableBounds: playableAreaBounds(outlines.flat()) };
  }

  const areas = [...outlines, ...constraints.flatMap((constraint) => constraint.areas)];
  const isInCountry = (coordinate: Coordinate, polygons: BoundaryPolygon[]) =>
    polygons.slice(0, outlines.length).some((polygon) => polygon.contains(coordinate));
  const isEliminated = (coordinate: Coordinate, polygons: BoundaryPolygon[]) => {
    let start = outlines.length;
    return constraints.some((constraint) => {
      const end = start + constraint.areas.length;
      const isInside = polygons.slice(start, end).every((polygon) => polygon.contains(coordinate));
      start = end;
      return isInside === (constraint.eliminates === "inside");
    });
  };

  const eliminated = polygonsFromBoundaryRings(regionBoundaryRings(
    areas,
    (coordinate, polygons) =>
      isInCountry(coordinate, polygons) && isEliminated(coordinate, polygons),
    MINIMUM_RING_AREA,
  ));
  const playable = regionBoundaryRings(
    areas,
    (coordinate, polygons) =>
      isInCountry(coordinate, polygons) && !isEliminated(coordinate, polygons),
    MINIMUM_RING_AREA,
  ).filter((ring) => ringArea(ring) > 0);

  return {
    eliminatedArea: {
      type: "Feature",
      properties: {},
      geometry: { type: "MultiPolygon", coordinates: eliminated },
    } satisfies GeoJSON.Feature<GeoJSON.MultiPolygon>,
    playableBounds: playableAreaBounds((playable.length > 0 ? playable : outlines).flat()),
  };
}
