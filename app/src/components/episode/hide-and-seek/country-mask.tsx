"use client";

import type * as GeoJSON from "geojson";
import type { FilterSpecification } from "maplibre-gl";
import { useEffect } from "react";
import { MapGeoJSON, useMap } from "@/components/ui/map";
import { MAPLIBRE_INVESTIGATION_COLORS } from "@/components/ui/map-colors";
import {
    orientedRing,
    playableAreaBounds,
    polygonOuterRings,
} from "@/lib/region-geometry";

type CountryFeature = GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon>;

const COUNTRY_LABEL_LAYER_IDS = ["place_country_1", "place_country_2"] as const;

function countryCityFilters(
    country: CountryFeature,
): Record<string, FilterSpecification> {
    const withinCountry: FilterSpecification = ["within", country];

    return {
        place_city_r6: [
            "all",
            ["==", ["get", "class"], "city"],
            [">=", ["number", ["get", "rank"], 0], 6],
            withinCountry,
        ],
        place_city_r5: [
            "all",
            ["==", ["get", "class"], "city"],
            [">=", ["number", ["get", "rank"], 0], 0],
            ["<=", ["number", ["get", "rank"], 0], 5],
            withinCountry,
        ],
        place_city_dot_r7: [
            "all",
            ["==", ["get", "class"], "city"],
            ["<=", ["number", ["get", "rank"], 0], 7],
            withinCountry,
        ],
        place_city_dot_r4: [
            "all",
            ["==", ["get", "class"], "city"],
            ["<=", ["number", ["get", "rank"], 0], 4],
            withinCountry,
        ],
        place_city_dot_r2: [
            "all",
            ["==", ["get", "class"], "city"],
            ["<=", ["number", ["get", "rank"], 0], 2],
            withinCountry,
        ],
        place_city_dot_z7: [
            "all",
            ["!", ["has", "capital"]],
            ["!", ["in", ["get", "class"], ["literal", ["country", "state"]]]],
            withinCountry,
        ],
        place_capital_dot_z7: [
            "all",
            [">", ["number", ["get", "capital"], 0], 0],
            withinCountry,
        ],
    };
}

/**
 * Derives everything an investigation map needs from a country boundary. Only
 * outer rings are used, so enclaves inside the country stay visible.
 */
export function createCountryMap(country: CountryFeature) {
    const outlines = polygonOuterRings({
        type: "FeatureCollection",
        features: [country],
    });

    return {
        bounds: playableAreaBounds(outlines.flat()),
        cityFilters: countryCityFilters(country),
        mask: {
            type: "Feature",
            properties: {},
            geometry: {
                type: "Polygon",
                coordinates: [
                    [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]],
                    ...outlines.map((outline) => orientedRing(outline, true)),
                ],
            },
        } satisfies GeoJSON.Feature<GeoJSON.Polygon>,
        outlines,
    };
}

/** Hides the basemap, its country names, and its city labels outside one country. */
export function CountryMask({
    id,
    mask,
    cityFilters,
}: {
    id: string;
    mask: GeoJSON.Feature<GeoJSON.Polygon>;
    cityFilters: Record<string, FilterSpecification>;
}) {
    const { map, isLoaded, resolvedTheme } = useMap();

    useEffect(() => {
        if (!map || !isLoaded) return;

        for (const layerId of COUNTRY_LABEL_LAYER_IDS) {
            if (map.getLayer(layerId)) map.setLayoutProperty(layerId, "visibility", "none");
        }
        for (const [layerId, filter] of Object.entries(cityFilters)) {
            if (map.getLayer(layerId)) map.setFilter(layerId, filter);
        }
    }, [cityFilters, isLoaded, map]);

    return (
        <MapGeoJSON
            id={id}
            data={mask}
            beforeId="place_city_r6"
            fillPaint={{
                "fill-color": MAPLIBRE_INVESTIGATION_COLORS.outside[resolvedTheme],
                "fill-opacity": 1,
            }}
            linePaint={false}
        />
    );
}
