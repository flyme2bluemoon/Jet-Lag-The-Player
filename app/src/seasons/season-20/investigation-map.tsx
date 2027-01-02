"use client";

import type * as GeoJSON from "geojson";
import { useEffect, useMemo } from "react";
import { ITALY_GEOJSON_URL, ITALY_NON_TYRRHENIAN_URL } from "@/generated/geojson-assets";
import { CountryMask, createCountryMap } from "@/components/episode/hide-and-seek/country-mask";
import { getInvestigationMapResetBounds } from "@/components/episode/hide-and-seek/investigation-map-bounds";
import {
  INVESTIGATION_MAP_MAX_ZOOM,
  InvestigationMapResetControls,
} from "@/components/episode/hide-and-seek/investigation-map-controls";
import { SeekersTrackerOverlay } from "@/components/episode/hide-and-seek/seekers-tracker-overlay";
import type { SeekersTrackerState, TrackerCoordinate } from "@/components/episode/hide-and-seek/types";
import { Map, MapGeoJSON, MapRoute, useMap } from "@/components/ui/map";
import { MAPLIBRE_COLORS, MAPLIBRE_INVESTIGATION_COLORS } from "@/components/ui/map-colors";
import { useGeoJson } from "@/lib/geojson";
import { polygonOuterRings } from "@/lib/region-geometry";
import { getEliminatedArea } from "./eliminated-area";
import type { Run } from "./episode-records";
import type { InvestigationConstraints, MapConstraint } from "./map-constraints";
import { WEATHER_BANDS, type WeatherArea } from "./weather-areas";

type Boundary = GeoJSON.FeatureCollection<GeoJSON.MultiPolygon, { name: string }>;

const EXCLUSION_PATTERN = "season-twenty-exclusion";

// Register before the fill layer mounts, including after a basemap style change.
function ExclusionPattern() {
  const { map, isLoaded } = useMap();
  useEffect(() => {
    if (!isLoaded || !map || map.hasImage(EXCLUSION_PATTERN)) return;

    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Unable to draw investigation map hatching.");
    // Keep the wash lighter than the stripes so the basemap reads between them.
    context.globalAlpha = 0.5;
    context.fillStyle = MAPLIBRE_INVESTIGATION_COLORS.eliminated;
    context.fillRect(0, 0, 32, 32);
    context.globalAlpha = 0.6;
    context.strokeStyle = MAPLIBRE_COLORS.jetLagNavyBlue;
    context.lineWidth = 5;
    // Extend each stroke past the tile so the diagonal repeats without seams.
    for (const x of [0, 32, 64]) {
      context.moveTo(x + 4, -4);
      context.lineTo(x - 36, 36);
    }
    context.stroke();
    map.addImage(EXCLUSION_PATTERN, context.getImageData(0, 0, 32, 32), { pixelRatio: 2 });
  }, [isLoaded, map]);
  return null;
}

export function InvestigationMap({
  investigation: { constraints, isNearestTyrrhenian, zone },
  weatherAreas,
  run,
  seekersTrackerState,
  trail,
}: {
  investigation: InvestigationConstraints;
  weatherAreas: readonly WeatherArea[];
  run: Run;
  seekersTrackerState: SeekersTrackerState | null;
  trail: readonly TrackerCoordinate[] | undefined;
}) {
  const italy = useGeoJson<Boundary>(ITALY_GEOJSON_URL);
  const country = useMemo(
    () => italy && createCountryMap(italy.features[0]!),
    [italy],
  );
  const nonTyrrhenian = useGeoJson<Boundary>(
    isNearestTyrrhenian ? ITALY_NON_TYRRHENIAN_URL : null,
  );

  const geometry = useMemo(() => {
    if (!country) return null;

    const waterConstraints = isNearestTyrrhenian && nonTyrrhenian
      ? polygonOuterRings(nonTyrrhenian).map<MapConstraint>((ring) => ({
        areas: [ring],
        eliminates: "inside",
      }))
      : [];
    return getEliminatedArea(country.outlines, [...constraints, ...waterConstraints]);
  }, [constraints, country, isNearestTyrrhenian, nonTyrrhenian]);

  const resetBounds = useMemo(() => {
    // The inbound route can still span many miles when the graphic appears.
    if (zone) return zone.bounds;
    if (!geometry) return null;
    return seekersTrackerState
      ? getInvestigationMapResetBounds(geometry.playableBounds, seekersTrackerState)
      : geometry.playableBounds;
  }, [geometry, seekersTrackerState, zone]);

  return (
    <div className="bg-map-canvas relative h-80 overflow-hidden sm:h-96">
      {country && geometry && resetBounds && (
        <Map
          key={zone ? `${run.id}-zone` : run.id}
          bounds={zone?.bounds ?? country.bounds}
          fitBoundsOptions={{ padding: zone ? { top: 72, right: 56, bottom: 32, left: 24 } : 24 }}
          minZoom={3.5}
          maxZoom={INVESTIGATION_MAP_MAX_ZOOM}
          dragRotate={false}
          touchPitch={false}
        >
          <ExclusionPattern />
          <CountryMask
            id="season-twenty-italy-mask"
            mask={country.mask}
            cityFilters={country.cityFilters}
          />
          {weatherAreas.map(({ label, data }) => (
            <MapGeoJSON
              key={label}
              data={data}
              beforeId="geojson-fill-season-twenty-italy-mask"
              fillPaint={{
                "fill-color": MAPLIBRE_INVESTIGATION_COLORS.eliminated,
                // Overlapping bands build to 46% opacity at the center.
                "fill-opacity": 1 - Math.pow(0.54, 1 / WEATHER_BANDS),
                "fill-antialias": false,
              }}
              linePaint={false}
            />
          ))}
          {geometry.eliminatedArea && (
            <MapGeoJSON
              id="season-twenty-eliminated-area"
              data={geometry.eliminatedArea}
              beforeId="place_city_r6"
              fillPaint={{
                "fill-pattern": EXCLUSION_PATTERN,
              }}
              linePaint={false}
            />
          )}
          {zone && (
            <MapRoute
              id="hiding-zone"
              coordinates={zone.outline}
              color={MAPLIBRE_COLORS.jetLagBlue}
              width={2}
              interactive={false}
            />
          )}
          {trail && (
            <>
              <MapRoute
                id="vietri-search"
                coordinates={trail}
                color={MAPLIBRE_COLORS.jetLagGreen}
                width={6}
                interactive={false}
              />
              <MapRoute
                id="vietri-search-dashes"
                coordinates={trail}
                color={MAPLIBRE_COLORS.jetLagRed}
                width={3}
                dashArray={[2, 2]}
                interactive={false}
              />
            </>
          )}
          {seekersTrackerState && (
            <SeekersTrackerOverlay
              key={seekersTrackerState.id}
              currentHider={run.hider}
              state={seekersTrackerState}
            />
          )}
          <InvestigationMapResetControls bounds={resetBounds} />
        </Map>
      )}
    </div>
  );
}
