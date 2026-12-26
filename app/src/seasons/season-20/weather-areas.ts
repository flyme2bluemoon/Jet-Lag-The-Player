import type { FeatureCollection, Polygon } from "geojson";
import type { Coordinate } from "@/lib/region-geometry";

export const WEATHER_BANDS = 20;

// Broad regions sketched from the episode graphics, not measured weather contours.
// Fade towards each edge with overlapping translucent fills in geographic space.
function patch(
  [longitude, latitude]: Coordinate,
  eastRadius: number,
  northRadius: number,
  slope = 0,
): Polygon[] {
  return Array.from({ length: WEATHER_BANDS }, (_, band) => {
    const scale = 1 - 0.75 * band / (WEATHER_BANDS - 1);
    const ring = Array.from({ length: 48 }, (_, index) => {
      const angle = 2 * Math.PI * index / 48;
      const dx = scale * eastRadius * Math.cos(angle);
      return [longitude + dx, latitude + slope * dx + scale * northRadius * Math.sin(angle)];
    });
    return { type: "Polygon", coordinates: [[...ring, ring[0]!]] };
  });
}

function region(label: string, polygons: Polygon[]) {
  const data: FeatureCollection<Polygon> = {
    type: "FeatureCollection",
    features: polygons.map((geometry) => ({ type: "Feature", properties: {}, geometry })),
  };
  return { label, data };
}

export type WeatherArea = ReturnType<typeof region>;

export const WEATHER_AREAS: Readonly<Partial<Record<string, WeatherArea>>> = {
  // Episode 1, 8:27–8:31 and 11:15–11:23. The coastal strip near Rome stays clear.
  "sam-1-humidity": region("Higher humidity", [
    ...patch([10.2, 45.1], 4.2, 1.45, 0.15),
    ...patch([12.85, 43.45], 1.65, 1.25, -0.55),
    ...patch([14.55, 41.55], 2.15, 0.88, -0.48),
    ...patch([16.95, 40.65], 1.8, 0.8, -0.4),
    ...patch([9, 40.1], 0.85, 1.8),
    ...patch([14, 37.65], 2.1, 0.95),
  ]),
  // Episode 1, 34:07–34:33. Lighter winds west of Napoli Centrale.
  "sam-1-wind": region("Lower wind speed", [
    ...patch([14.025, 40.94], 0.32, 0.33, 0.6),
  ]),
  // Episode 2, 15:22 and 17:12. Hotter inland belt and western Sicily.
  "adam-1-temperature": region("Higher temperature", [
    ...patch([15.52, 41.45], 0.98, 0.85, -0.22),
    ...patch([16.75, 40.53], 1.36, 0.66, -0.4),
    ...patch([17.92, 40.36], 0.72, 0.36, -0.36),
    ...patch([13.12, 37.63], 2.04, 1.24),
  ]),
};
