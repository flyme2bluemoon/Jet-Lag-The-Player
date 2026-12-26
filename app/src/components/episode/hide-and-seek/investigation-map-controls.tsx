"use client";

import type { Map as MapLibreMap } from "maplibre-gl";
import { MapControls } from "@/components/ui/map";
import {
    getInvestigationMapResetPadding,
    type InvestigationMapBounds,
    type InvestigationMapOverlay,
} from "./investigation-map-bounds";

export const INVESTIGATION_MAP_MAX_ZOOM = 22;

/** Map controls whose Reset keeps the given bounds clear of the map overlays. */
export function InvestigationMapResetControls({
    bounds,
}: {
    bounds: InvestigationMapBounds;
}) {
    const getResetPadding = (map: MapLibreMap) => {
        const container = map.getContainer();
        const seekersOverlay = container.querySelector(
            '[data-investigation-map-overlay="seekers"]',
        );
        const controlsOverlay = container.querySelector(
            ".hide-and-seek-investigation-map-controls",
        );
        const attributionOverlay = container.querySelector(
            'a[href="https://carto.com/attribution/"]',
        )?.parentElement ?? null;
        const overlayElements = [
            [seekersOverlay, "top"],
            [controlsOverlay, "right"],
            [attributionOverlay, "bottom"],
        ] as const;
        const overlays = overlayElements.flatMap<InvestigationMapOverlay>(
            ([element, edge]) => element
                ? [{ edge, bounds: element.getBoundingClientRect() }]
                : [],
        );

        return getInvestigationMapResetPadding(
            container.getBoundingClientRect(),
            overlays,
        );
    };

    return (
        <MapControls
            className="hide-and-seek-investigation-map-controls"
            resetView={{
                bounds,
                padding: getResetPadding,
                maxZoom: INVESTIGATION_MAP_MAX_ZOOM,
            }}
        />
    );
}
