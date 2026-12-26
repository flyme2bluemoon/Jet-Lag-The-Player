"use client";

import type * as GeoJSON from "geojson";
import { useMemo } from "react";
import {
    CENTRE_PARTY_CANTONS_URL,
    NON_MITTELLAND_REGIONS_URL,
    ZURICH_CANTON_URL,
} from "@/generated/geojson-assets";
import {
    CountryMask,
    createCountryMap,
} from "@/components/episode/hide-and-seek/country-mask";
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
import {
    boundsOverlap,
    circleCoordinates,
    playableAreaBounds,
    polygonBounds,
    polygonOuterRings,
    polygonsFromBoundaryRings,
    regionBoundaryRings,
    ringArea,
    type Coordinate,
} from "@/lib/region-geometry";
import { useSwitzerlandGeoJson } from "@/lib/switzerland-geojson";
import type { SeasonNineState } from "./timeline-data";

const MIN_HIDER_LONGITUDE = 8.3093;
const ADAM_FINALE_MIN_HIDER_LONGITUDE = 7.44115;
const MAX_HIDER_LATITUDE = 47.0502;
const MEGGEN_STATION: Coordinate = [8.38306, 47.05015];
const SAM_MEGGEN_LONGITUDE_EVENT_ID = "47d454a3-2b4c-41a4-9bd9-019d41f92123";
const ADAM_FINALE_LONGITUDE_EVENT_ID = "3aed6dee-dbaa-4bcb-8e15-c628332087d9";
const SAM_PLATEAU_REGION_EVENT_ID = "7752ab74-3e56-4059-9f2f-c2279f090382";
const SAM_ZURICH_CANTON_EVENT_ID = "902d3f18-9259-47e5-9b91-fca5e7933e0c";
const ADAM_NOT_ZURICH_CANTON_EVENT_ID = "ce2c3fcf-64fe-43d5-8604-8b31af974b11";
const ARTH_GOLDAU_STATION: Coordinate = [8.54965, 47.04913];
const ANDERMATT_STATION: Coordinate = [8.59333, 46.63684];
const STEINEN_STATION: Coordinate = [8.60747, 47.04769];
const GISIKON_ROOT_STATION: Coordinate = [8.39472, 47.12118];
const WINTERTHUR_STATION: Coordinate = [8.72397, 47.50031];
const BERN_STATION: Coordinate = [7.43996, 46.94891];
const SOLOTHURN_STATION: Coordinate = [7.54268, 47.20425];
const STADION_SCHUETZENWIESE: Coordinate = [8.71813, 47.50075];
const HOSPENTAL_STATION: Coordinate = [8.5696, 46.6195];
// const WINTERTHUR_TOESS_STATION: Coordinate = [8.7093, 47.4898];
const WINTERTHUR_TOESS_STATION: Coordinate = [8.7121341, 47.4953199];
const MERLISCHACHEN_STATION: Coordinate = [8.409058, 47.06766];
type CentrePartyCantons = GeoJSON.FeatureCollection<
    GeoJSON.Polygon | GeoJSON.MultiPolygon,
    { id: number; name: string }
>;
type NonMittellandRegions = GeoJSON.FeatureCollection<
    GeoJSON.Polygon | GeoJSON.MultiPolygon,
    { id: number; region: string; subregion: string }
>;
type ZurichCanton = GeoJSON.FeatureCollection<
    GeoJSON.Polygon,
    { id: number; name: string }
>;

type RadarConstraintDefinition = {
    center: Coordinate;
    radiusMiles: number;
    result: "hit" | "miss";
};

const RADAR_CONSTRAINTS_BY_EVENT_ID: Readonly<Record<string, RadarConstraintDefinition>> = {
    "97128882-7671-4d04-869d-90c58e530401": {
        center: ARTH_GOLDAU_STATION,
        radiusMiles: 25,
        result: "miss",
    },
    "1f5fd38f-49b2-4a69-bab9-6cad868f04c2": {
        center: ANDERMATT_STATION,
        radiusMiles: 10,
        result: "hit",
    },
    "50fb97fd-1dbd-4674-bd9a-6fb909e9bcb2": {
        center: STEINEN_STATION,
        radiusMiles: 25,
        result: "hit",
    },
    "5b99c4ce-933f-4cf2-b01c-b46b0e6779e1": {
        center: GISIKON_ROOT_STATION,
        radiusMiles: 25,
        result: "miss",
    },
    "d26f2a5e-c47d-4fa5-8e30-f1f22710b67c": {
        center: WINTERTHUR_STATION,
        radiusMiles: 5,
        result: "hit",
    },
    "6ab7d123-8c75-4f62-8777-95fee10fa23f": {
        center: STADION_SCHUETZENWIESE,
        radiusMiles: 0.5,
        result: "miss",
    },
    "c34befe7-d37d-44e0-bfb1-7fea4aa415a7": {
        center: WINTERTHUR_STATION,
        radiusMiles: 50,
        result: "miss",
    },
    "3300d096-2ffd-4ce7-b2ed-a84dbfd04553": {
        center: BERN_STATION,
        radiusMiles: 10,
        result: "miss",
    },
    "492385e2-2ea0-4914-a2c4-ac7279889aca": {
        center: BERN_STATION,
        radiusMiles: 25,
        result: "hit",
    },
    "c2243c5c-1671-441a-9732-39b24653dfbc": {
        center: SOLOTHURN_STATION,
        radiusMiles: 5,
        result: "miss",
    },
};

function applyDirectionalHints(
    coordinates: Coordinate[],
    minimumLongitude: number | null,
    hasLatitudeConstraint: boolean,
) {
    // Keep each hint as a separate candidate polygon. Clipping a concave outline
    // into one ring can incorrectly join disconnected pieces when the outline
    // crosses the hint boundary more than twice (Switzerland crosses 8.3093°E four times).
    const candidateAreas = [coordinates];
    if (minimumLongitude !== null || hasLatitudeConstraint) {
        const bounds = polygonBounds(coordinates);
        const padding = Math.max(
            bounds.maxLongitude - bounds.minLongitude,
            bounds.maxLatitude - bounds.minLatitude,
            1,
        );
        const westernEdge = minimumLongitude ?? bounds.minLongitude - padding;
        const easternEdge = bounds.maxLongitude + padding;
        const southernEdge = bounds.minLatitude - padding;
        const northernEdge = hasLatitudeConstraint
            ? MAX_HIDER_LATITUDE
            : bounds.maxLatitude + padding;
        candidateAreas.push([
            [westernEdge, southernEdge],
            [easternEdge, southernEdge],
            [easternEdge, northernEdge],
            [westernEdge, northernEdge],
        ]);
    }
    return candidateAreas;
}

function intersectPlayableAreaBounds(candidateAreas: Coordinate[][]) {
    const [firstArea, ...remainingAreas] = candidateAreas;
    if (!firstArea) throw new Error("At least one candidate area is required.");

    return remainingAreas
        .map(playableAreaBounds)
        .reduce<[[number, number], [number, number]]>((intersection, bounds) => [
            [
                Math.max(intersection[0][0], bounds[0][0]),
                Math.max(intersection[0][1], bounds[0][1]),
            ],
            [
                Math.min(intersection[1][0], bounds[1][0]),
                Math.min(intersection[1][1], bounds[1][1]),
            ],
        ], playableAreaBounds(firstArea));
}

function playableBoundaryRings(
    candidateAreas: Coordinate[][],
    excludedAreas: Coordinate[][],
    minimumRingArea: number,
) {
    return regionBoundaryRings(
        [...candidateAreas, ...excludedAreas],
        (coordinate, polygons) => {
            if (!polygons.slice(0, candidateAreas.length).every((polygon) => (
                polygon.contains(coordinate)
            ))) return false;
            return !polygons.slice(candidateAreas.length).some((polygon) => (
                polygon.contains(coordinate)
            ));
        },
        minimumRingArea,
    );
}

function eliminatedBoundaryRings(
    candidateAreas: Coordinate[][],
    excludedAreas: Coordinate[][],
    switzerlandOutline: Coordinate[],
    minimumRingArea: number,
) {
    const existingSwitzerlandIndex = candidateAreas.findIndex(
        (area) => area === switzerlandOutline,
    );
    const areas = existingSwitzerlandIndex === -1
        ? [...candidateAreas, ...excludedAreas, switzerlandOutline]
        : [...candidateAreas, ...excludedAreas];
    const switzerlandIndex = existingSwitzerlandIndex === -1
        ? areas.length - 1
        : existingSwitzerlandIndex;

    return regionBoundaryRings(
        areas,
        (coordinate, polygons) => {
            if (!polygons[switzerlandIndex]!.contains(coordinate)) return false;
            const isCandidate = polygons.slice(0, candidateAreas.length).every(
                (polygon) => polygon.contains(coordinate),
            );
            const isExcluded = polygons
                .slice(candidateAreas.length, candidateAreas.length + excludedAreas.length)
                .some((polygon) => polygon.contains(coordinate));
            return !isCandidate || isExcluded;
        },
        minimumRingArea,
    );
}

function combinedMapGeometry(
    candidateAreas: Coordinate[][],
    excludedAreas: Coordinate[][],
    switzerlandOutline: Coordinate[],
    minimumRingArea = 1e-10,
) {
    const candidateBounds = candidateAreas.map(polygonBounds).reduce((intersection, bounds) => ({
        minLongitude: Math.max(intersection.minLongitude, bounds.minLongitude),
        minLatitude: Math.max(intersection.minLatitude, bounds.minLatitude),
        maxLongitude: Math.min(intersection.maxLongitude, bounds.maxLongitude),
        maxLatitude: Math.min(intersection.maxLatitude, bounds.maxLatitude),
    }));
    const relevantExcludedAreas = excludedAreas
        .filter((area) => boundsOverlap(candidateBounds, polygonBounds(area)));
    const playableRings = playableBoundaryRings(
        candidateAreas,
        relevantExcludedAreas,
        minimumRingArea,
    );
    const playableOuterRings = playableRings.filter((ring) => ringArea(ring) > 0);
    const eliminatedRings = eliminatedBoundaryRings(
        candidateAreas,
        relevantExcludedAreas,
        switzerlandOutline,
        minimumRingArea,
    );
    const polygons = polygonsFromBoundaryRings(eliminatedRings);

    return {
        eliminatedArea: {
            type: "Feature",
            properties: { id: "season-nine-eliminated-area" },
            geometry: polygons.length === 1
                ? {
                    type: "Polygon",
                    coordinates: polygons[0]!,
                }
                : {
                    type: "MultiPolygon",
                    coordinates: polygons,
                },
        } satisfies GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon, { id: string }>,
        playableBounds: playableOuterRings.length > 0
            ? playableAreaBounds(playableOuterRings.flat())
            : intersectPlayableAreaBounds(candidateAreas),
    };
}

export function InvestigationMap({
    seekersTrackerState,
    state,
}: {
    seekersTrackerState: SeekersTrackerState;
    state: SeasonNineState;
}) {
    const switzerlandGeoJson = useSwitzerlandGeoJson();
    const runKey = `${state.currentRunStartedAt.episode}:${state.currentRunStartedAt.at}`;
    const switzerlandMap = useMemo(() => {
        const feature = switzerlandGeoJson?.features[0];
        if (!feature) return null;

        const { outlines, ...country } = createCountryMap(feature);
        return { ...country, outline: outlines[0]! };
    }, [switzerlandGeoJson]);
    const answeredQuestionIds = useMemo(
        () => new Set(
            state.questions
                .filter((question) => question.status === "answered")
                .map((question) => question.id),
        ),
        [state.questions],
    );
    const radarConstraints = useMemo(
        () => state.questions.flatMap((question) => {
            if (question.status !== "answered") return [];
            const definition = RADAR_CONSTRAINTS_BY_EVENT_ID[question.eventId];
            return definition ? [{ ...definition, eventId: question.eventId }] : [];
        }),
        [state.questions],
    );
    const radarHit = radarConstraints
        .filter((constraint) => constraint.result === "hit")
        .at(-1);
    const isFirstAdamRun = state.currentHider === "adam"
        && state.currentRunStartedAt.episode === "episode-1"
        && state.currentRunStartedAt.at === 0;
    const hasLongitudeConstraint = isFirstAdamRun && answeredQuestionIds.has("longitude");
    const hasSamMeggenLongitudeConstraint = state.questions.some(
        (question) => question.status === "answered"
            && question.eventId === SAM_MEGGEN_LONGITUDE_EVENT_ID,
    );
    const hasAdamFinaleLongitudeConstraint = state.questions.some(
        (question) => question.status === "answered"
            && question.eventId === ADAM_FINALE_LONGITUDE_EVENT_ID,
    );
    const hasSamPlateauRegionConstraint = state.questions.some(
        (question) => question.status === "answered"
            && question.eventId === SAM_PLATEAU_REGION_EVENT_ID,
    );
    const hasSamZurichCantonConstraint = state.questions.some(
        (question) => question.status === "answered"
            && question.eventId === SAM_ZURICH_CANTON_EVENT_ID,
    );
    const hasAdamZurichCantonElimination = state.questions.some(
        (question) => question.status === "answered"
            && question.eventId === ADAM_NOT_ZURICH_CANTON_EVENT_ID,
    );
    const hasZurichCantonConstraint = hasSamZurichCantonConstraint
        || hasAdamZurichCantonElimination;
    const minimumHiderLongitude = hasSamMeggenLongitudeConstraint
        ? MEGGEN_STATION[0]
        : hasAdamFinaleLongitudeConstraint
            ? ADAM_FINALE_MIN_HIDER_LONGITUDE
            : hasLongitudeConstraint
                ? MIN_HIDER_LONGITUDE
                : null;
    const hasLatitudeConstraint = isFirstAdamRun && answeredQuestionIds.has("latitude");
    const hasCentrePartyElimination = answeredQuestionIds.has("political-party");
    const centrePartyCantons = useGeoJson<CentrePartyCantons>(
        hasCentrePartyElimination ? CENTRE_PARTY_CANTONS_URL : null,
    );
    const nonMittellandRegions = useGeoJson<NonMittellandRegions>(
        hasSamPlateauRegionConstraint ? NON_MITTELLAND_REGIONS_URL : null,
    );
    const zurichCanton = useGeoJson<ZurichCanton>(
        hasZurichCantonConstraint ? ZURICH_CANTON_URL : null,
    );
    const endgameStations = {
        sam: WINTERTHUR_TOESS_STATION,
        ben: MERLISCHACHEN_STATION,
        adam: isFirstAdamRun ? HOSPENTAL_STATION : null,
    } satisfies Record<SeasonNineState["currentHider"], Coordinate | null>;
    const endgameStation = endgameStations[state.currentHider];
    const hasPlayableAreaConstraint = minimumHiderLongitude !== null
        || hasLatitudeConstraint
        || radarHit !== undefined
        || hasSamZurichCantonConstraint
        || (state.endgame && endgameStation !== null);

    const mapGeometry = useMemo(() => {
        if (!switzerlandMap) return null;
        if (hasCentrePartyElimination && !centrePartyCantons) return null;
        if (hasSamPlateauRegionConstraint && !nonMittellandRegions) return null;
        if (hasZurichCantonConstraint && !zurichCanton) return null;

        const preciseArea = state.endgame && endgameStation
            ? circleCoordinates(endgameStation, 1)
            : radarHit
                ? circleCoordinates(radarHit.center, radarHit.radiusMiles)
                : switzerlandMap.outline;
        const directionalCandidateAreas = applyDirectionalHints(
            preciseArea,
            minimumHiderLongitude,
            hasLatitudeConstraint,
        );

        const cantonAreas = hasSamZurichCantonConstraint
            ? polygonOuterRings(zurichCanton!)
            : [];
        const candidateAreas = [...directionalCandidateAreas, ...cantonAreas];

        const biogeographicalAreas = hasSamPlateauRegionConstraint
            ? polygonOuterRings(nonMittellandRegions!)
            : [];
        const centrePartyAreas = hasCentrePartyElimination
            ? polygonOuterRings(centrePartyCantons!)
            : [];
        const excludedAreas = [
            ...biogeographicalAreas,
            ...centrePartyAreas,
            ...(hasAdamZurichCantonElimination ? polygonOuterRings(zurichCanton!) : []),
            ...radarConstraints
                .filter((constraint) => constraint.result === "miss")
                .map((constraint) => circleCoordinates(
                    constraint.center,
                    constraint.radiusMiles,
                )),
        ];
        const hasEliminatedArea = hasPlayableAreaConstraint || excludedAreas.length > 0;
        const combinedGeometry = hasEliminatedArea
            ? combinedMapGeometry(
                candidateAreas,
                excludedAreas,
                switzerlandMap.outline,
                hasSamPlateauRegionConstraint ? 5e-5 : undefined,
            )
            : null;

        return {
            eliminatedArea: combinedGeometry?.eliminatedArea ?? null,
            playableBounds: combinedGeometry?.playableBounds
                ?? intersectPlayableAreaBounds(candidateAreas),
        };
    }, [
        centrePartyCantons,
        hasAdamZurichCantonElimination,
        hasLatitudeConstraint,
        hasPlayableAreaConstraint,
        hasCentrePartyElimination,
        hasSamPlateauRegionConstraint,
        hasSamZurichCantonConstraint,
        hasZurichCantonConstraint,
        minimumHiderLongitude,
        nonMittellandRegions,
        endgameStation,
        radarConstraints,
        radarHit,
        state.endgame,
        switzerlandMap,
        zurichCanton,
    ]);
    const resetBounds = useMemo(
        () => mapGeometry && getInvestigationMapResetBounds(
            mapGeometry.playableBounds,
            seekersTrackerState,
        ),
        [mapGeometry, seekersTrackerState],
    );

    return (
        <div className="bg-map-canvas relative h-80 overflow-hidden sm:h-96">
            {switzerlandMap && mapGeometry && resetBounds && (
                <Map
                    key={runKey}
                    bounds={switzerlandMap.bounds}
                    fitBoundsOptions={{ padding: 24 }}
                    minZoom={5.5}
                    maxZoom={INVESTIGATION_MAP_MAX_ZOOM}
                    dragRotate={false}
                    touchPitch={false}
                >
                    <CountryMask
                        id="season-nine-switzerland-mask"
                        mask={switzerlandMap.mask}
                        cityFilters={switzerlandMap.cityFilters}
                    />
                    {mapGeometry.eliminatedArea && (
                        <MapGeoJSON
                            id="season-nine-eliminated-area"
                            data={mapGeometry.eliminatedArea}
                            beforeId="place_city_r6"
                            fillPaint={{
                                "fill-color": MAPLIBRE_INVESTIGATION_COLORS.eliminated,
                                "fill-opacity": 0.62,
                            }}
                            linePaint={false}
                        />
                    )}
                    <SeekersTrackerOverlay
                        key={seekersTrackerState.id}
                        currentHider={state.currentHider}
                        state={seekersTrackerState}
                    />
                    <InvestigationMapResetControls bounds={resetBounds} />
                </Map>
            )}
        </div>
    );
}
