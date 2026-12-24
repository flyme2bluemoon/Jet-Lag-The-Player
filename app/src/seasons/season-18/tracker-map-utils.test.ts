import { describe, expect, it } from "vitest";
import { getTrackerBounds, getTrackerLabelShift, isTrackerInView } from "./tracker-map-utils";

describe("getTrackerBounds", () => {
    it("centers on a shared starting point", () => {
        expect(getTrackerBounds([
            { position: [-74, 41], trajectoryCoordinates: [] },
            { position: [-74, 41], trajectoryCoordinates: [] },
        ])).toEqual([[-74, 41], [-74, 41]]);
    });

    it("includes a stationary team and the full extent of a curved route", () => {
        expect(getTrackerBounds([
            { position: [-91, 42], trajectoryCoordinates: [] },
            {
                position: [-78, 41],
                trajectoryCoordinates: [[-74, 41], [-81, 43], [-90, 35]],
            },
        ])).toEqual([[-91, 35], [-74, 43]]);
    });
});

describe("getTrackerLabelShift", () => {
    it("leaves a label alone when there is space on its preferred side", () => {
        expect(getTrackerLabelShift(150, "left", 12, 120, 30, 344)).toEqual([0, 0]);
    });

    it("moves outward-facing labels under the pin at either edge", () => {
        expect(getTrackerLabelShift(72, "right", -12, 120, 30, 344)).toEqual([72, 27]);
        expect(getTrackerLabelShift(272, "left", 12, 120, 30, 344)).toEqual([-72, 27]);
    });

    it("lets markers and labels leave the viewport together during a pan", () => {
        expect(getTrackerLabelShift(-200, "right", -12, 120, 30, 344)).toEqual([0, 0]);
    });
});

describe("isTrackerInView", () => {
    it("keeps a journey spanning the map but recenters after both teams arrive in the west", () => {
        const memphis = { x: 72, y: 420 };
        expect(isTrackerInView([memphis, { x: 586, y: 188 }], 658, 576)).toBe(true);
        expect(isTrackerInView([memphis, { x: 138, y: 137 }], 658, 576)).toBe(false);
    });

    it("reserves space for the pin above the coordinate", () => {
        expect(isTrackerInView([{ x: 180, y: 60 }, { x: 260, y: 300 }], 344, 496)).toBe(false);
    });
});
