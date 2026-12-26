import { existsSync, readFileSync } from "node:fs";
import type * as GeoJSON from "geojson";
import { describe, expect, it } from "vitest";
import { polygonOuterRings, ringArea, type Coordinate } from "@/lib/region-geometry";
import { getEliminatedArea } from "./eliminated-area";
import { events, getRun, playerId } from "./episode-records";
import { getSeasonTwentyGameState } from "./game-state";
import { SEEKERS_ROUTES } from "./seekers-routes";
import { STATIONS } from "./seekers-tracker-data";

const one = (at: number) => getSeasonTwentyGameState({ episode: "episode-1", at });
const two = (at: number) => getSeasonTwentyGameState({ episode: "episode-2", at });

describe("timeline", () => {
  it("resolves every event without missing questions, photos or stations", () => {
    for (const { timestamp, photoPath } of events) {
      expect(() => getSeasonTwentyGameState(timestamp)).not.toThrow();
      if (photoPath) expect(existsSync(`public${photoPath}`), photoPath).toBe(true);
    }
  });

  it("follows each run from hiding to seeking, rest, endgame and the catch", () => {
    expect(one(37).timeline).toMatchObject({ status: "hiding", run: { hider: "sam" } });
    expect(one(38).timeline).toMatchObject({ status: "seeking", endgame: false });
    expect(one(3600).timeline.status).toBe("resting");
    expect(one(3606).timeline.status).toBe("seeking");
    expect(one(4054).timeline.endgame).toBe(false);
    expect(one(4055).timeline.endgame).toBe(true);
    expect(one(4725).timeline.status).toBe("found");
    expect(one(4760).timeline).toMatchObject({
      status: "hiding", endgame: false, questions: [], run: { hider: "adam" },
    });
    expect(two(0).timeline).toMatchObject({ status: "hiding", run: { hider: "adam" } });
    expect(two(56).timeline.status).toBe("seeking");
    expect(two(3518).timeline.endgame).toBe(true);
    expect(two(4499).timeline).toMatchObject({ status: "hiding", run: { hider: "ben" } });
  });

  it("reveals answers and photos in order and rewinds", () => {
    const platform = (at: number) =>
      one(at).timeline.questions.find(({ askId }) => askId === "sam-1-platform");
    const interior = (at: number) =>
      one(at).timeline.questions.find(({ askId }) => askId === "sam-1-station-interior");
    expect(platform(2133)).toBeUndefined();
    expect(platform(2134)).toMatchObject({ status: "waiting", response: null });
    expect(platform(2142)?.response).not.toContain("Vietri");
    expect(interior(1480)).toMatchObject({ status: "answered", photoPath: null });
    expect(interior(1483)?.photoPath).toBe("/season-20/episode-1/1483.jpg");
    expect(platform(2134)?.status).toBe("waiting");
  });

  it("shows weather answers as the bound on the board", () => {
    const response = one(2069).timeline.questions.find(({ askId }) => askId === "sam-1-wind")?.response;
    expect(response).toBe("Higher. The Hider’s wind speed is ≥ 7 mph, compared with Napoli Centrale.");
  });

  it("separates vetoed and randomized questions from answered ones", () => {
    const status = (at: number, id: string) =>
      two(at).timeline.questions.find(({ askId }) => askId === id)?.status;
    expect(status(1175, "adam-1-coastline")).toBe("vetoed");
    expect(status(1300, "adam-1-three-buildings")).toBe("randomized");
    expect(status(1525, "adam-1-three-trees")).toBe("answered");
  });

  it("adds bonuses to the leaderboard only once the episode scores them", () => {
    expect(one(4724).timeline.leaderboard).toEqual([]);
    expect(one(4730).timeline.leaderboard).toMatchObject([
      { hider: "sam", totalSeconds: 54804, bonusSeconds: null },
    ]);
    expect(one(4755).timeline.leaderboard).toMatchObject([
      { hider: "sam", totalSeconds: 17 * 3600 + 33 * 60 + 24 },
    ]);
    expect(two(4496).timeline.leaderboard).toMatchObject([
      { hider: "sam", totalSeconds: 17 * 3600 + 33 * 60 + 24 },
      { hider: "adam", totalSeconds: 15 * 3600 + 35 * 60 + 8 },
    ]);
  });

  it("shows the countdown, running clock and final time for the matching phase", () => {
    expect(one(4790).clock).toEqual({ label: "Time left to hide", seconds: 14395, lastKnown: true });
    expect(two(10).clock).toBeNull();
    expect(two(56).clock).toMatchObject({ label: "Hiding time", seconds: 0 });
    expect(two(4450).clock).toEqual({ label: "Final hiding time", seconds: 36608, lastKnown: false });
  });

  it("keeps projections stable between boundaries", () => {
    expect(one(200.25).timeline).toBe(one(200).timeline);
    expect(one(700.25).seekersTracker).toBe(one(700).seekersTracker);
  });
});

describe("seekers tracker", () => {
  it("follows stations and journeys, and ignores the hider", () => {
    expect(one(10).seekersTracker).toBeNull();
    expect(one(24).seekersTracker).toMatchObject({ kind: "point", label: "Narni-Amelia" });
    expect(one(700).seekersTracker).toMatchObject({
      kind: "transit", label: "Narni-Amelia → Roma Termini",
    });
    expect(one(4830).seekersTracker?.label).toBe("Vietri sul Mare-Amalfi");
    expect(two(3300).seekersTracker?.label).toBe("Salerno Concordia → Positano");
    expect(two(4565).seekersTracker?.label).toBe("Positano");
  });

  it("has a route for every train and ferry the seekers take", () => {
    for (const { kind, transport, from, to, players = [], runId } of events) {
      const { seekers } = getRun(runId);
      if (kind !== "travel" || !players.some((name) => seekers.includes(playerId(name)))) continue;
      if (transport === "train" || transport === "ferry") {
        expect(SEEKERS_ROUTES).toHaveProperty([`${from} → ${to}`]);
      }
    }
  });
});

describe("investigation map", () => {
  type Boundary = GeoJSON.FeatureCollection<GeoJSON.MultiPolygon>;
  const load = (name: string) =>
    JSON.parse(readFileSync(`assets/geojson/${name}`, "utf8")) as Boundary;
  const outlines = polygonOuterRings(load("italy.geojson"));
  const nonTyrrhenian = load("italy-non-tyrrhenian.json");
  const water = polygonOuterRings(nonTyrrhenian).map((ring) => ({
    areas: [ring], eliminates: "inside" as const,
  }));
  const investigate = ({ investigation }: ReturnType<typeof one>) =>
    getEliminatedArea(outlines, [
      ...investigation.constraints,
      ...investigation.isNearestTyrrhenian ? water : [],
    ]);

  const inRing = ([x, y]: Coordinate, ring: Coordinate[]) =>
    ring.reduce((inside, [ax, ay], index) => {
      const [bx, by] = ring[(index + 1) % ring.length]!;
      return ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax ? !inside : inside;
    }, false);
  const eliminates = (area: ReturnType<typeof investigate>, point: Coordinate) =>
    (area.eliminatedArea?.geometry.coordinates ?? []).some(
      ([outer, ...holes]) => inRing(point, outer!) && !holes.some((hole) => inRing(point, hole)),
    );

  const PLACES = {
    milan: [9.19, 45.46], rome: [12.45, 41.95], florence: [11.25, 43.77],
    pescara: [14.18, 42.44], isernia: [14.23, 41.59], naples: [14.25, 40.87],
    caserta: [14.33, 41.07], avellino: [14.79, 40.91], potenza: [15.8, 40.64],
    torreDelGreco: [14.38, 40.8],
    cagliari: [9.12, 39.25], palermo: [13.34, 38.1], catania: [15.05, 37.52], cefalu: [14.03, 38.01], eboli: [15.06, 40.62],
  } satisfies Record<string, Coordinate>;
  const eliminatedPlaces = (state: ReturnType<typeof one>) => {
    const area = investigate(state);
    return Object.entries(PLACES).filter(([, point]) => eliminates(area, point)).map(([name]) => name);
  };

  it("keeps every island of the outline when shading", () => {
    // Tracing silently drops self-crossing rings, so a bad asset would lose an island.
    const { eliminatedArea } = getEliminatedArea(outlines, [
      { areas: [[[0, 30], [25, 30], [25, 50], [0, 50]]], eliminates: "inside" },
    ]);
    const sortedAreas = (rings: Coordinate[][]) =>
      rings.map((ring) => Math.abs(ringArea(ring)).toFixed(4)).toSorted();
    expect(sortedAreas(eliminatedArea!.geometry.coordinates.map(([outer]) => outer!.slice(1))))
      .toEqual(sortedAreas(outlines));
  });

  it("never eliminates the hider's station", () => {
    // Just inland, so the simplified coastline cannot decide the result.
    const spots = { "sam-1": [14.7281, 40.6755], "adam-1": [14.4875, 40.6292] } as const;
    const revisions = new Map(events.map(({ timestamp, runId }) => {
      const state = getSeasonTwentyGameState(timestamp);
      return [state.investigation, { runId, state }];
    }));
    expect(revisions.size).toBeLessThan(20);
    for (const { runId, state } of revisions.values()) {
      const spot = spots[runId as keyof typeof spots];
      if (spot) expect(eliminates(investigate(state), [...spot]), runId).toBe(false);
    }
  });

  it("narrows Sam's map answer by answer", () => {
    expect(investigate(one(600)).eliminatedArea).toBeNull();
    expect(eliminatedPlaces(one(601))).toEqual(["milan", "pescara", "catania"]);
    expect(eliminatedPlaces(one(1196))).toEqual([
      "milan", "rome", "florence", "pescara", "cagliari", "catania",
    ]);
    expect(eliminatedPlaces(one(1881))).toEqual([
      "milan", "rome", "florence", "pescara", "potenza", "cagliari", "palermo", "catania", "eboli",
    ]);
    expect(eliminatedPlaces(one(2313))).toEqual([
      "milan", "rome", "florence", "pescara", "isernia", "caserta", "potenza",
      "cagliari", "palermo", "catania", "eboli",
    ]);
    expect(eliminatedPlaces(one(2842))).toEqual([
      "milan", "rome", "florence", "pescara", "isernia", "caserta", "potenza",
      "torreDelGreco", "cagliari", "palermo", "catania", "eboli",
    ]);
  });

  it("does not turn vetoes into eliminations", () => {
    expect(investigate(one(1695))).toEqual(investigate(one(1500)));
  });

  it("leaves a ring around Salerno, then the hiding zone, on Adam's map", () => {
    expect(eliminatedPlaces(two(2156))).toEqual([
      "milan", "rome", "florence", "pescara", "isernia", "naples", "caserta", "potenza",
      "torreDelGreco", "cagliari", "palermo", "catania", "cefalu",
    ]);
    const [[west, south], [east, north]] = investigate(two(3518)).playableBounds;
    const [longitude, latitude] = STATIONS.Positano!;
    expect(west).toBeGreaterThan(longitude - 0.011);
    expect(east).toBeLessThan(longitude + 0.011);
    expect(south).toBeGreaterThan(latitude - 0.008);
    expect(north).toBeLessThan(latitude + 0.008);
  });
});
