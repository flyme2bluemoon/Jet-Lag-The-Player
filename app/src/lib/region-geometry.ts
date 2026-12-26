import type * as GeoJSON from "geojson";

export type Coordinate = [longitude: number, latitude: number];

function closeRing(coordinates: Coordinate[]) {
    const first = coordinates[0];
    const last = coordinates.at(-1);
    if (!first || !last) return coordinates;
    if (first[0] === last[0] && first[1] === last[1]) return coordinates;
    return [...coordinates, first];
}

export function ringArea(coordinates: Coordinate[]) {
    return coordinates.reduce((area, coordinate, index) => {
        const next = coordinates[(index + 1) % coordinates.length]!;
        return area + coordinate[0] * next[1] - next[0] * coordinate[1];
    }, 0) / 2;
}

export function orientedRing(coordinates: Coordinate[], clockwise: boolean) {
    const isClockwise = ringArea(coordinates) < 0;
    return closeRing(isClockwise === clockwise ? coordinates : coordinates.toReversed());
}

function polygonContainsCoordinate(polygon: Coordinate[][], coordinate: Coordinate) {
    const [outerRing, ...holes] = polygon;
    if (!outerRing) return false;
    const outerBounds = polygonBounds(outerRing);
    if (!createPolygonContainmentIndex(outerRing, outerBounds)(coordinate)) return false;

    return !holes.some((hole) => {
        const holeBounds = polygonBounds(hole);
        return createPolygonContainmentIndex(hole, holeBounds)(coordinate);
    });
}

function ringInteriorCoordinate(ring: Coordinate[]) {
    const bounds = polygonBounds(ring);
    const scale = Math.max(
        bounds.maxLongitude - bounds.minLongitude,
        bounds.maxLatitude - bounds.minLatitude,
    );
    const contains = createPolygonContainmentIndex(ring, bounds);
    const clockwise = ringArea(ring) < 0;

    for (let index = 0; index < ring.length; index += 1) {
        const start = ring[index]!;
        const end = ring[(index + 1) % ring.length]!;
        const vector = subtractCoordinates(end, start);
        const length = Math.hypot(vector[0], vector[1]);
        if (length < 1e-10) continue;

        const midpoint: Coordinate = [
            (start[0] + end[0]) / 2,
            (start[1] + end[1]) / 2,
        ];
        const inwardNormal: Coordinate = clockwise
            ? [vector[1] / length, -vector[0] / length]
            : [-vector[1] / length, vector[0] / length];

        for (const scaleFactor of [1e-7, 1e-8, 1e-9, 1e-10]) {
            const offset = Math.min(scale * scaleFactor, length * 1e-3);
            const candidate: Coordinate = [
                midpoint[0] + inwardNormal[0] * offset,
                midpoint[1] + inwardNormal[1] * offset,
            ];
            if (contains(candidate)) return candidate;
        }
    }

    throw new Error("Unable to find an interior coordinate for a generated map ring.");
}

export function circleCoordinates(center: Coordinate, radiusMiles: number) {
    const earthRadiusMiles = 3958.8;
    const angularDistance = radiusMiles / earthRadiusMiles;
    const centerLatitude = center[1] * Math.PI / 180;
    const centerLongitude = center[0] * Math.PI / 180;
    const coordinates: Coordinate[] = [];

    for (let step = 0; step < 72; step += 1) {
        const bearing = step / 72 * Math.PI * 2;
        const latitude = Math.asin(
            Math.sin(centerLatitude) * Math.cos(angularDistance)
            + Math.cos(centerLatitude) * Math.sin(angularDistance) * Math.cos(bearing),
        );
        const longitude = centerLongitude + Math.atan2(
            Math.sin(bearing) * Math.sin(angularDistance) * Math.cos(centerLatitude),
            Math.cos(angularDistance) - Math.sin(centerLatitude) * Math.sin(latitude),
        );
        coordinates.push([longitude * 180 / Math.PI, latitude * 180 / Math.PI]);
    }

    return coordinates;
}

function crossProduct([leftX, leftY]: Coordinate, [rightX, rightY]: Coordinate) {
    return leftX * rightY - leftY * rightX;
}

function subtractCoordinates([leftX, leftY]: Coordinate, [rightX, rightY]: Coordinate): Coordinate {
    return [leftX - rightX, leftY - rightY];
}

type BoundarySegment = {
    start: Coordinate;
    end: Coordinate;
    cuts: number[];
    bounds: ReturnType<typeof polygonBounds>;
};

function segmentIntersection(left: BoundarySegment, right: BoundarySegment) {
    const leftVector = subtractCoordinates(left.end, left.start);
    const rightVector = subtractCoordinates(right.end, right.start);
    const denominator = crossProduct(leftVector, rightVector);
    if (Math.abs(denominator) < 1e-12) return null;

    const startsDelta = subtractCoordinates(right.start, left.start);
    const leftProgress = crossProduct(startsDelta, rightVector) / denominator;
    const rightProgress = crossProduct(startsDelta, leftVector) / denominator;
    const tolerance = 1e-10;
    if (
        leftProgress < -tolerance
        || leftProgress > 1 + tolerance
        || rightProgress < -tolerance
        || rightProgress > 1 + tolerance
    ) return null;

    return {
        leftProgress: Math.max(0, Math.min(1, leftProgress)),
        rightProgress: Math.max(0, Math.min(1, rightProgress)),
    };
}

export function polygonBounds(polygon: Coordinate[]) {
    return polygon.reduce(
        (bounds, [longitude, latitude]) => ({
            minLongitude: Math.min(bounds.minLongitude, longitude),
            minLatitude: Math.min(bounds.minLatitude, latitude),
            maxLongitude: Math.max(bounds.maxLongitude, longitude),
            maxLatitude: Math.max(bounds.maxLatitude, latitude),
        }),
        {
            minLongitude: Infinity,
            minLatitude: Infinity,
            maxLongitude: -Infinity,
            maxLatitude: -Infinity,
        },
    );
}

function createPolygonContainmentIndex(
    polygon: Coordinate[],
    bounds: ReturnType<typeof polygonBounds>,
) {
    // Detailed coastlines need narrower rows to keep each lookup short.
    const rowCount = Math.max(64, Math.ceil(polygon.length / 4));
    const height = bounds.maxLatitude - bounds.minLatitude || 1;
    const rows = Array.from({ length: rowCount }, () => [] as number[]);
    const rowForLatitude = (latitude: number) => Math.max(0, Math.min(
        rowCount - 1,
        Math.floor((latitude - bounds.minLatitude) / height * rowCount),
    ));

    polygon.forEach((coordinate, index) => {
        const next = polygon[(index + 1) % polygon.length]!;
        const minRow = rowForLatitude(Math.min(coordinate[1], next[1]));
        const maxRow = rowForLatitude(Math.max(coordinate[1], next[1]));
        for (let row = minRow; row <= maxRow; row += 1) rows[row]!.push(index);
    });

    return ([longitude, latitude]: Coordinate) => {
        if (
            longitude < bounds.minLongitude
            || longitude > bounds.maxLongitude
            || latitude < bounds.minLatitude
            || latitude > bounds.maxLatitude
        ) return false;

        let isInside = false;
        for (const index of rows[rowForLatitude(latitude)]!) {
            const [currentLongitude, currentLatitude] = polygon[index]!;
            const [nextLongitude, nextLatitude] = polygon[(index + 1) % polygon.length]!;
            const crossesLatitude = currentLatitude > latitude !== nextLatitude > latitude;
            const crossingLongitude = (nextLongitude - currentLongitude)
                * (latitude - currentLatitude)
                / (nextLatitude - currentLatitude)
                + currentLongitude;
            if (crossesLatitude && longitude < crossingLongitude) isInside = !isInside;
        }
        return isInside;
    };
}

export function boundsOverlap(left: ReturnType<typeof polygonBounds>, right: ReturnType<typeof polygonBounds>) {
    return left.minLongitude <= right.maxLongitude
        && left.maxLongitude >= right.minLongitude
        && left.minLatitude <= right.maxLatitude
        && left.maxLatitude >= right.minLatitude;
}

function polygonSegments(polygon: Coordinate[]) {
    return polygon.map((start, index) => {
        const end = polygon[(index + 1) % polygon.length]!;
        return {
            start,
            end,
            cuts: [0, 1],
            bounds: {
                minLongitude: Math.min(start[0], end[0]),
                minLatitude: Math.min(start[1], end[1]),
                maxLongitude: Math.max(start[0], end[0]),
                maxLatitude: Math.max(start[1], end[1]),
            },
        };
    });
}

function coordinateAt(segment: BoundarySegment, progress: number): Coordinate {
    return [
        segment.start[0] + (segment.end[0] - segment.start[0]) * progress,
        segment.start[1] + (segment.end[1] - segment.start[1]) * progress,
    ];
}

function coordinateKey([longitude, latitude]: Coordinate) {
    return `${longitude.toFixed(8)},${latitude.toFixed(8)}`;
}

export type BoundaryPolygon = {
    bounds: ReturnType<typeof polygonBounds>;
    contains: (coordinate: Coordinate) => boolean;
    coordinates: Coordinate[];
    segments: BoundarySegment[];
};

function addPolygonIntersections(left: BoundaryPolygon, right: BoundaryPolygon) {
    const columnCount = 32;
    const rowCount = 32;
    const width = right.bounds.maxLongitude - right.bounds.minLongitude || 1;
    const height = right.bounds.maxLatitude - right.bounds.minLatitude || 1;
    const buckets = new globalThis.Map<string, number[]>();
    const cellIndex = (value: number, minimum: number, size: number, count: number) => (
        Math.max(0, Math.min(count - 1, Math.floor((value - minimum) / size * count)))
    );
    const cellRange = (bounds: ReturnType<typeof polygonBounds>) => ({
        minColumn: cellIndex(
            bounds.minLongitude,
            right.bounds.minLongitude,
            width,
            columnCount,
        ),
        maxColumn: cellIndex(
            bounds.maxLongitude,
            right.bounds.minLongitude,
            width,
            columnCount,
        ),
        minRow: cellIndex(bounds.minLatitude, right.bounds.minLatitude, height, rowCount),
        maxRow: cellIndex(bounds.maxLatitude, right.bounds.minLatitude, height, rowCount),
    });

    right.segments.forEach((segment, segmentIndex) => {
        const range = cellRange(segment.bounds);
        for (let column = range.minColumn; column <= range.maxColumn; column += 1) {
            for (let row = range.minRow; row <= range.maxRow; row += 1) {
                const key = `${column}:${row}`;
                buckets.set(key, [...buckets.get(key) ?? [], segmentIndex]);
            }
        }
    });

    for (const leftSegment of left.segments) {
        const range = cellRange(leftSegment.bounds);
        const candidates = new Set<number>();
        for (let column = range.minColumn; column <= range.maxColumn; column += 1) {
            for (let row = range.minRow; row <= range.maxRow; row += 1) {
                for (const segmentIndex of buckets.get(`${column}:${row}`) ?? []) {
                    candidates.add(segmentIndex);
                }
            }
        }

        for (const segmentIndex of candidates) {
            const rightSegment = right.segments[segmentIndex]!;
            if (!boundsOverlap(leftSegment.bounds, rightSegment.bounds)) continue;
            const intersection = segmentIntersection(leftSegment, rightSegment);
            if (!intersection) continue;
            leftSegment.cuts.push(intersection.leftProgress);
            rightSegment.cuts.push(intersection.rightProgress);
        }
    }
}

export function playableAreaBounds(candidateArea: Coordinate[]) {
    const longitudes = candidateArea.map(([longitude]) => longitude);
    const latitudes = candidateArea.map(([, latitude]) => latitude);

    return [
        [Math.min(...longitudes), Math.min(...latitudes)],
        [Math.max(...longitudes), Math.max(...latitudes)],
    ] as [[number, number], [number, number]];
}

export function polygonOuterRings(
    geoJson: GeoJSON.FeatureCollection<GeoJSON.Polygon | GeoJSON.MultiPolygon>,
) {
    return geoJson.features.flatMap((feature) => {
        const polygons = feature.geometry.type === "Polygon"
            ? [feature.geometry.coordinates]
            : feature.geometry.coordinates;

        return polygons.map(([outerRing]) => outerRing!.slice(0, -1).map(
            ([longitude, latitude]) => [longitude!, latitude!] as Coordinate,
        ));
    });
}

export function regionBoundaryRings(
    areas: Coordinate[][],
    includesCoordinate: (coordinate: Coordinate, polygons: BoundaryPolygon[]) => boolean,
    minimumRingArea: number,
) {
    const polygons = areas.map((coordinates) => {
        const bounds = polygonBounds(coordinates);
        return {
            bounds,
            contains: createPolygonContainmentIndex(coordinates, bounds),
            coordinates,
            segments: polygonSegments(coordinates),
        };
    });

    for (let leftIndex = 0; leftIndex < polygons.length; leftIndex += 1) {
        const left = polygons[leftIndex]!;
        for (let rightIndex = leftIndex + 1; rightIndex < polygons.length; rightIndex += 1) {
            const right = polygons[rightIndex]!;
            if (!boundsOverlap(left.bounds, right.bounds)) continue;

            addPolygonIntersections(left, right);
        }
    }
    const boundarySegments: { start: Coordinate; end: Coordinate }[] = [];

    for (const polygon of polygons) {
        for (const segment of polygon.segments) {
            const cuts = segment.cuts
                .toSorted((left, right) => left - right)
                .filter((cut, index, sorted) => index === 0 || cut - sorted[index - 1]! > 1e-9);
            for (let index = 0; index < cuts.length - 1; index += 1) {
                const start = coordinateAt(segment, cuts[index]!);
                const end = coordinateAt(segment, cuts[index + 1]!);
                const vector = subtractCoordinates(end, start);
                const length = Math.hypot(vector[0], vector[1]);
                if (length < 1e-10) continue;

                const midpoint: Coordinate = [
                    (start[0] + end[0]) / 2,
                    (start[1] + end[1]) / 2,
                ];
                const sampleOffset: Coordinate = [
                    -vector[1] / length * 1e-7,
                    vector[0] / length * 1e-7,
                ];
                const leftIsIncluded = includesCoordinate([
                    midpoint[0] + sampleOffset[0],
                    midpoint[1] + sampleOffset[1],
                ], polygons);
                const rightIsIncluded = includesCoordinate([
                    midpoint[0] - sampleOffset[0],
                    midpoint[1] - sampleOffset[1],
                ], polygons);
                if (leftIsIncluded === rightIsIncluded) continue;
                boundarySegments.push(leftIsIncluded ? { start, end } : { start: end, end: start });
            }
        }
    }

    const outgoing = new globalThis.Map<string, number[]>();
    boundarySegments.forEach((segment, index) => {
        const key = coordinateKey(segment.start);
        outgoing.set(key, [...outgoing.get(key) ?? [], index]);
    });
    const used = new Set<number>();
    const rings: Coordinate[][] = [];

    for (let startIndex = 0; startIndex < boundarySegments.length; startIndex += 1) {
        if (used.has(startIndex)) continue;
        const first = boundarySegments[startIndex]!;
        const ring = [first.start];
        let currentIndex = startIndex;

        while (!used.has(currentIndex)) {
            used.add(currentIndex);
            const current = boundarySegments[currentIndex]!;
            ring.push(current.end);
            if (coordinateKey(current.end) === coordinateKey(first.start)) break;
            const nextIndex = outgoing.get(coordinateKey(current.end))?.find(
                (candidateIndex) => !used.has(candidateIndex),
            );
            if (nextIndex === undefined) break;
            currentIndex = nextIndex;
        }

        if (
            ring.length >= 4
            && coordinateKey(ring[0]!) === coordinateKey(ring.at(-1)!)
            && Math.abs(ringArea(ring)) > minimumRingArea
        ) rings.push(ring.slice(0, -1));
    }

    return rings;
}

export function polygonsFromBoundaryRings(rings: Coordinate[][]) {
    const polygons = rings
        .filter((ring) => ringArea(ring) > 0)
        .map((outerRing) => ({ outerRing, holes: [] as Coordinate[][] }));

    for (const hole of rings.filter((ring) => ringArea(ring) < 0)) {
        const interiorCoordinate = ringInteriorCoordinate(hole);
        const containingPolygon = polygons
            .filter(({ outerRing }) => polygonContainsCoordinate(
                [outerRing],
                interiorCoordinate,
            ))
            .toSorted((left, right) => (
                Math.abs(ringArea(left.outerRing)) - Math.abs(ringArea(right.outerRing))
            ))[0];
        containingPolygon?.holes.push(hole);
    }

    return polygons.map(({ outerRing, holes }) => [
        orientedRing(outerRing, false),
        ...holes.map((hole) => orientedRing(hole, true)),
    ]);
}
