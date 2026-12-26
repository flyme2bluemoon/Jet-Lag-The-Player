"use client";

import type * as GeoJSON from "geojson";
import { useMemo } from "react";
import { ITALY_GEOJSON_URL, ITALY_NON_TYRRHENIAN_URL } from "@/generated/geojson-assets";
import { CountryMask, createCountryMap } from "@/components/episode/hide-and-seek/country-mask";
import { getInvestigationMapResetBounds } from "@/components/episode/hide-and-seek/investigation-map-bounds";
import {
  INVESTIGATION_MAP_MAX_ZOOM,
  InvestigationMapResetControls,
} from "@/components/episode/hide-and-seek/investigation-map-controls";
import { SeekersTrackerOverlay } from "@/components/episode/hide-and-seek/seekers-tracker-overlay";
import type { SeekersTrackerState } from "@/components/episode/hide-and-seek/types";
import { Map, MapGeoJSON } from "@/components/ui/map";
import { MAPLIBRE_INVESTIGATION_COLORS } from "@/components/ui/map-colors";
import { useGeoJson } from "@/lib/geojson";
import { polygonOuterRings } from "@/lib/region-geometry";
import { getEliminatedArea } from "./eliminated-area";
import type { Run } from "./episode-records";
import type { InvestigationConstraints, MapConstraint } from "./map-constraints";

type Boundary = GeoJSON.FeatureCollection<GeoJSON.MultiPolygon, { name: string }>;

export function InvestigationMap({
  investigation: { constraints, isNearestTyrrhenian },
  run,
  seekersTrackerState,
}: {
  investigation: InvestigationConstraints;
  run: Run;
  seekersTrackerState: SeekersTrackerState | null;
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
    if (!geometry) return null;
    return seekersTrackerState
      ? getInvestigationMapResetBounds(geometry.playableBounds, seekersTrackerState)
      : geometry.playableBounds;
  }, [geometry, seekersTrackerState]);

  return (
    <div className="bg-map-canvas relative h-80 overflow-hidden sm:h-96">
      {country && geometry && resetBounds && (
        <Map
          key={run.id}
          bounds={country.bounds}
          fitBoundsOptions={{ padding: 24 }}
          minZoom={3.5}
          maxZoom={INVESTIGATION_MAP_MAX_ZOOM}
          dragRotate={false}
          touchPitch={false}
        >
          <CountryMask
            id="season-twenty-italy-mask"
            mask={country.mask}
            cityFilters={country.cityFilters}
          />
          {geometry.eliminatedArea && (
            <MapGeoJSON
              id="season-twenty-eliminated-area"
              data={geometry.eliminatedArea}
              beforeId="place_city_r6"
              fillPaint={{
                "fill-color": MAPLIBRE_INVESTIGATION_COLORS.eliminated,
                "fill-opacity": 0.62,
              }}
              linePaint={false}
            />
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
