import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buffer } from "@turf/buffer";
import { featureCollection, polygon } from "@turf/helpers";
import { union } from "@turf/union";

/**
 * Outline for Season 19's outside-Japan mask, derived from the application
 * prefecture set rather than a separately simplified ADM0 download, so the
 * mask never cuts through prefecture fills.
 *
 * The coastline is morphologically closed: islands that nearly
 * touch the coast merge into it, and straits and bay mouths narrower than twice
 * the closing radius fill in. The mask is a world polygon with one hole per
 * outline part. MapLibre tiles it with geojson-vt, which quantizes and
 * simplifies each ring independently, so water gaps narrower than the
 * simplification tolerance collapse and the hole rings touch. Earcut then
 * bridges holes across land and paints mask-colored triangles over Japan.
 * The added water matches the basemap water color.
 *
 * Run `pnpm generate:japan-boundary` after regenerating the prefectures.
 * The app build only hashes and copies the checked-in outline.
 */
const assetsDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../assets/geojson",
);
const prefecturesPath = path.join(assetsDir, "japan-prefectures.geojson");
const outputPath = path.join(assetsDir, "japan.geojson");
/** Drop dissolve crumbs smaller than the prefecture generator's minimum part. */
const MINIMUM_POLYGON_AREA = 0.00008;
const CLOSING_RADIUS_KM = 1;
// Four segments per quadrant keep the rounded coastline compact.
const BUFFER_OPTIONS = { units: "kilometers", steps: 4 };
/**
 * Erode slightly less than the dilation. Buffer arcs are inscribed polygons,
 * so an exact closing cuts up to ~65 m inside convex coasts; the margin keeps
 * every prefecture strictly inside the outline.
 */
const CONTAINMENT_MARGIN_KM = 0.1;
/** ~1 m, well inside the containment margin. */
const COORDINATE_DECIMALS = 5;

function roundRing(ring) {
  const factor = 10 ** COORDINATE_DECIMALS;
  const rounded = [];
  for (const [longitude, latitude] of ring) {
    const point = [
      Math.round(longitude * factor) / factor,
      Math.round(latitude * factor) / factor,
    ];
    const previous = rounded.at(-1);
    if (previous?.[0] !== point[0] || previous?.[1] !== point[1]) {
      rounded.push(point);
    }
  }
  return rounded;
}

function ringArea(ring) {
  let area = 0;
  for (let index = 0; index < ring.length - 1; index += 1) {
    area +=
      ring[index][0] * ring[index + 1][1] - ring[index + 1][0] * ring[index][1];
  }
  return Math.abs(area / 2);
}

/** Outer rings of a Polygon or MultiPolygon, dropping holes and crumbs. */
function outerRings(geometry) {
  const polygons =
    geometry.type === "Polygon"
      ? [geometry.coordinates]
      : geometry.type === "MultiPolygon"
        ? geometry.coordinates
        : null;
  if (!polygons) {
    throw new TypeError(`Unexpected outline geometry type: ${geometry.type}`);
  }

  return polygons
    .map(([outerRing]) => outerRing)
    .filter((ring) => ringArea(ring) >= MINIMUM_POLYGON_AREA);
}

function closeOutline(rings) {
  // Expansion distributes over union. Merge after expansion so the largest
  // input to the positive buffer is one prefecture, even on Honshu.
  const dilated = union(
    featureCollection(
      rings.map((ring) =>
        buffer(polygon([ring]), CLOSING_RADIUS_KM, BUFFER_OPTIONS),
      ),
    ),
  );
  if (!dilated?.geometry) {
    throw new RangeError("Japan outline dilation produced empty geometry");
  }

  return outerRings(dilated.geometry).flatMap((ring) => {
    const eroded = buffer(
      polygon([ring]),
      -(CLOSING_RADIUS_KM - CONTAINMENT_MARGIN_KM),
      BUFFER_OPTIONS,
    );
    return eroded?.geometry ? outerRings(eroded.geometry) : [];
  });
}

const source = JSON.parse(await readFile(prefecturesPath, "utf8"));
if (!Array.isArray(source.features) || source.features.length === 0) {
  throw new TypeError("Expected japan-prefectures.geojson FeatureCollection");
}

// Normalize self-intersections (including an island off Fukuoka) before
// buffering. Dissolving across prefectures here would create a single
// coastline too large for Turf to buffer efficiently.
const rings = closeOutline(
  source.features.flatMap((feature) => {
    // Turf requires two inputs. A self-union also repairs single polygons.
    const normalized = union(featureCollection([feature, feature]));
    return outerRings(normalized.geometry);
  }),
);
if (rings.length === 0) {
  throw new RangeError("Japan outline closing produced no usable polygons");
}

const geometry = {
  type: "MultiPolygon",
  coordinates: rings.map((ring) => [roundRing(ring)]),
};

const result = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {
        shapeName: "Japan",
        shapeGroup: "JPN",
        shapeType: "ADM0",
        source: "closed-dissolve-of-japan-prefectures",
      },
      geometry,
    },
  ],
};

await writeFile(outputPath, `${JSON.stringify(result)}\n`);

console.log(
  `Wrote Japan outline (${geometry.type}, ${rings.length} parts) to ${outputPath}`,
);
