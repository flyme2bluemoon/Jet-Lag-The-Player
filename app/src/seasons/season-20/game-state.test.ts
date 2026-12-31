import { existsSync, readFileSync } from "node:fs";
import type * as GeoJSON from "geojson";
import { describe, expect, it } from "vitest";
import { polygonOuterRings, ringArea, type Coordinate } from "@/lib/region-geometry";
import { getEliminatedArea } from "./eliminated-area";
import { events, getRun, playerId } from "./episode-records";
import { getSeasonTwentyGameState } from "./game-state";
import { SEEKERS_ROUTES } from "./seekers-routes";
import { VIETRI_SEARCH } from "./vietri-search";
import { STATIONS } from "./seekers-tracker-data";

const one = (at: number) => getSeasonTwentyGameState({ episode: "episode-1", at });
const two = (at: number) => getSeasonTwentyGameState({ episode: "episode-2", at });

const three = (at: number) => getSeasonTwentyGameState({ episode: "episode-3", at });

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
    expect(one(4050).timeline.endgame).toBe(false);
    expect(one(4051).timeline.endgame).toBe(true);
    expect(one(4725).timeline.status).toBe("found");
    expect(one(4760).timeline).toMatchObject({
      status: "hiding", endgame: false, questions: [], run: { hider: "adam" },
    });
    expect(two(0).timeline).toMatchObject({ status: "hiding", run: { hider: "adam" } });
    expect(two(56).timeline.status).toBe("seeking");
    expect(two(3518).timeline.endgame).toBe(true);
    expect(two(4499).timeline).toMatchObject({ status: "hiding", run: { hider: "ben" } });
  });

  it("carries Ben into Episode 3 and reveals the catch, score and handoff in playback order", () => {
    expect(three(0).timeline.run).toBe(two(4565).timeline.run);
    expect(three(74.1).timeline.status).toBe("seeking");
    expect(three(74.1).clock?.seconds).toBe(1);
    expect(three(1050).timeline.status).toBe("resting");
    expect(three(1098).timeline.status).toBe("seeking");
    expect(three(227).hand.cards.get("curse-of-fortuna")).toBe(1);
    expect(three(1685).hand.size).toBe(0);
    expect(three(3868.9).clock).toMatchObject({ label: "Final hiding time", seconds: 34127 });
    expect(three(3875).timeline.leaderboard.at(-1)?.totalSeconds).toBe(34127);
    expect(three(3876).timeline.leaderboard.at(-1)?.totalSeconds).toBe(36827);
    expect(three(3880).timeline).toMatchObject({
      status: "hiding", run: { id: "adam-2" }, questions: [], endgame: false,
    });
    expect(three(3880).hand.size).toBe(0);
    expect(three(197).timeline.questions[0]?.photoPath).toBeNull();
    expect(three(198).timeline.questions[0]?.photoPath).toBe("/season-20/episode-3/198.jpg");
  });

  it("keeps the water question out of the log until the Sending graphic", () => {
    const water = (at: number) =>
      one(at).timeline.questions.find(({ askId }) => askId === "sam-1-water");
    expect(water(530)).toBeUndefined();
    expect(water(541)).toMatchObject({
      status: "waiting", askedAt: { episode: "episode-1", at: 541 },
    });
    expect(water(540.99)).toBeUndefined();
  });

  it("waits for confirmation when a thermometer skips the Sending graphic", () => {
    const thermometer = (at: number) =>
      two(at).timeline.questions.find(({ askId }) => askId === "adam-1-thermometer-25");
    expect(thermometer(509)).toBeUndefined();
    expect(thermometer(510)?.status).toBe("waiting");
  });

  it("reveals answers and photos in order and rewinds", () => {
    const platform = (at: number) =>
      one(at).timeline.questions.find(({ askId }) => askId === "sam-1-platform");
    const interior = (at: number) =>
      one(at).timeline.questions.find(({ askId }) => askId === "sam-1-station-interior");
    expect(platform(2133)).toBeUndefined();
    expect(platform(2134)).toMatchObject({ status: "waiting", response: null });
    expect(platform(2142)?.response).toBe("Photo received");
    expect(interior(1480)).toMatchObject({
      status: "answered", response: "Photo received", photoPath: null, photoAlt: null,
    });
    expect(interior(1483)).toMatchObject({
      response: "Photo received", photoPath: "/season-20/episode-1/1483.jpg",
      photoAlt: expect.stringContaining("white passage"),
    });
    expect(platform(2134)?.status).toBe("waiting");
  });

  it("shows weather answers as the bound on the board", () => {
    const response = one(2069).timeline.questions.find(({ askId }) => askId === "sam-1-wind")?.response;
    expect(response).toBe("Higher. The Hider’s wind speed is ≥ 7 mph, compared with Napoli Centrale.");
  });

  it("separates vetoed and randomized questions from answered ones", () => {
    const question = (at: number, id: string) =>
      two(at).timeline.questions.find(({ askId }) => askId === id);
    expect(question(1175, "adam-1-coastline")?.status).toBe("vetoed");
    const randomized = { status: "randomized", response: "Randomized" };
    expect(question(1300, "adam-1-three-buildings")).toMatchObject(randomized);
    expect(question(1929, "adam-1-radar-25")).toMatchObject(randomized);
    expect(question(1525, "adam-1-three-trees")?.status).toBe("answered");
  });

  it("logs card names and targets and keeps veto responses short", () => {
    for (const event of events.filter(({ kind }) => kind === "veto")) {
      const { questions } = getSeasonTwentyGameState(event.timestamp).timeline;
      expect(questions.find(({ askId }) => askId === event.askId)?.response).toBe("Veto");
    }
    expect(one(776).timeline.cardPlays).toMatchObject([
      { name: "Duplicate Another Card", usage: "→ Veto Question" },
      { name: "Veto Question", usage: "Tallest mountain" },
    ]);
    expect(two(1292).timeline.cardPlays.at(-1)).toMatchObject({
      name: "Randomize Question", usage: "Three buildings",
    });
    expect(two(4458).timeline.cardPlays.slice(-2).map(({ usage }) => usage))
      .toEqual(["→ 60 Minute Bonus", "→ 60 Minute Bonus"]);
  });

  it("logs discard costs only as they are revealed", () => {
    expect(one(2165).timeline.cardPlays.at(-1)?.usage).toBe("Discarded 2 × 10 Minute Bonus");
    expect(two(2719).timeline.cardPlays.at(-1)?.usage)
      .toBe("Discarded Curse of the Bermuda Triangle · 10 Minute Bonus");
    expect(two(4331).timeline.cardPlays.at(-1)?.usage).toBe("Discarded 20 Minute Bonus");
    expect(two(4325).timeline.cardPlays.at(-1)?.usage).toBeUndefined();
  });

  it("adds bonuses to the leaderboard only once the episode scores them", () => {
    expect(one(4724).timeline.leaderboard).toEqual([]);
    expect(one(4730).timeline.leaderboard).toMatchObject([
      { hider: "sam", totalSeconds: 54804 },
    ]);
    expect(one(4755).timeline.leaderboard).toMatchObject([
      { hider: "sam", totalSeconds: 17 * 3600 + 33 * 60 + 24 },
    ]);
    expect(two(4496).timeline.leaderboard).toMatchObject([
      { hider: "sam", totalSeconds: 17 * 3600 + 33 * 60 + 24 },
      { hider: "adam", totalSeconds: 15 * 3600 + 35 * 60 + 8 },
    ]);
  });

  it("hides the countdown and shows elapsed time once seeking begins", () => {
    expect(one(4790).clock).toBeNull();
    expect(two(4565).clock).toBeNull();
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
  it("switches to Roma Termini when the 8:57 AM Rome graphic appears", () => {
    expect(one(933).seekersTracker).toMatchObject({
      kind: "point", label: "Roma Termini", endsAt: { episode: "episode-1", at: 1027.933333 },
    });
    expect(one(932.99).seekersTracker).toMatchObject({
      kind: "transit", label: "Narni-Amelia → Roma Termini", endsAt: { episode: "episode-1", at: 933 },
    });
  });

  it("shows Napoli Centrale at the arrival graphic and on both returns", () => {
    for (const at of [1456.833333, 2475.933333, 3164.766667]) {
      expect(one(at).seekersTracker).toMatchObject({ kind: "point", label: "Napoli Centrale" });
      expect(one(at - 0.01).seekersTracker?.kind).toBe("transit");
    }
  });

  it("stops at the station between the Pompei walk and the return train", () => {
    expect(one(3091).seekersTracker?.kind).toBe("transit");
    expect(one(3092).seekersTracker).toMatchObject({
      kind: "point", label: "Pompei Scavi Villa dei Misteri",
    });
    expect(one(3102).seekersTracker?.kind).toBe("transit");
  });

  it("switches at every recorded tracker boundary in both playback directions", () => {
    for (const { timestamp, seekersAt, from, to, players = [], runId } of events) {
      const route = `${from} → ${to}`;
      if (!seekersAt && !(SEEKERS_ROUTES[route] &&
        players.some((player) => getRun(runId).seekers.includes(playerId(player))))) continue;
      const at = getSeasonTwentyGameState(timestamp).seekersTracker;
      expect(at).toMatchObject({ startedAt: timestamp, label: seekersAt ?? route });
      const before = getSeasonTwentyGameState({ ...timestamp, at: timestamp.at - 0.001 }).seekersTracker;
      if (before) expect(before.endsAt).toEqual(timestamp);
      expect(getSeasonTwentyGameState(timestamp).seekersTracker).toEqual(at);
    }
  });

  it("follows stations and journeys, and ignores the hider", () => {
    expect(one(10).seekersTracker).toBeNull();
    expect(one(24).seekersTracker).toMatchObject({ kind: "point", label: "Narni-Amelia" });
    expect(one(700).seekersTracker).toMatchObject({
      kind: "transit", label: "Narni-Amelia → Roma Termini",
    });
    expect(two(3300).seekersTracker?.label).toBe("Salerno Concordia → Positano");
    expect(two(4565).seekersTracker?.label).toBe("Positano");
  });

  it("reveals the Vietri search in walking order and shortens it on rewind", () => {
    const trail = (at: number) => VIETRI_SEARCH.get(one(at).seekersTracker!.label);
    expect(trail(4283)).toBeUndefined();
    const detour = trail(4384)!;
    expect(detour[0]).toEqual(STATIONS["Vietri sul Mare-Amalfi"]);
    expect(detour.at(-1)).toEqual([14.72279, 40.67884]);
    expect(trail(4468)?.at(-1)).toEqual(trail(4643)?.at(-1));
    const complete = trail(4724.766667)!;
    expect(complete.slice(0, detour.length)).toEqual(detour);
    expect(complete.at(-1)).toEqual([14.73274, 40.67214]);
    expect(trail(4724.76)).not.toContainEqual(complete.at(-1));
    const earlier = trail(4319)!;
    expect(earlier.length).toBeLessThan(detour.length);
    expect(earlier).toEqual(detour.slice(0, earlier.length));
  });

  it("carries the overpass location into Episode 2 without revealing it before the catch", () => {
    const caught = one(4724.766667).seekersTracker;
    expect(caught).toMatchObject({
      kind: "point", label: "Vietri sul Mare", coordinate: [14.73274, 40.67214],
    });
    expect(one(4830).seekersTracker).toEqual(caught);
    expect(two(0).seekersTracker).toEqual(caught);
    expect(two(52).seekersTracker).toEqual(caught);
    expect(two(244).seekersTracker?.label).toBe("Vietri sul Mare-Amalfi");
    expect(one(4724.76).seekersTracker?.label).toBe("Curved wall");
  });

  it("draws the walk from the overpass to the station only while the seekers are walking", () => {
    const start = two(62.99).seekersTracker;
    const walk = two(63).seekersTracker;
    const arrival = two(243.9).seekersTracker;
    if (start?.kind !== "point" || walk?.kind !== "transit" || arrival?.kind !== "point") {
      throw new Error("Expected two stops connected by a walking route");
    }
    expect(walk.label).toBe("Vietri sul Mare → Vietri sul Mare-Amalfi");
    expect(walk.route[0]).toEqual(start.coordinate);
    expect(walk.route.at(-1)).toEqual(arrival.coordinate);
    expect(walk.route.some(([lng, lat]) => lng < 14.729 && lat < 40.672)).toBe(true);
    expect(two(243.89).seekersTracker).toEqual(walk);
    expect(two(62.99).seekersTracker).toEqual(start);
  });

  it("connects the Episode 3 journeys to the confirmed tracker locations", () => {
    for (const [departure, arrival, from, to] of [
      [388, 955, "Positano", "Salerno Molo Manfredi"],
      [980, 1039.1, "Salerno Molo Manfredi", "Salerno"],
      [1248, 1396, "Salerno", "Napoli Centrale"],
      [3135, 3317, "Napoli Centrale", "Caserta"],
      [3455, 3489.5, "Caserta", "Capua"],
    ] as const) {
      const tracker = three(departure).seekersTracker;
      expect(tracker?.label).toBe(`${from} → ${to}`);
      if (tracker?.kind !== "transit") throw new Error("Expected a seeker journey");
      expect(tracker.route[0]).toEqual(STATIONS[from]);
      expect(tracker.route.at(-1)).toEqual(STATIONS[to]);
      expect(three(arrival).seekersTracker).toMatchObject({ kind: "point", label: to });
    }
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

  it("shows approximate weather areas only after each answer and within its run", () => {
    const labels = (state: ReturnType<typeof one>) => state.timeline.weatherAreas.map(({ label }) => label);
    expect(labels(one(486))).toEqual([]);
    expect(labels(one(487))).toEqual(["Higher humidity"]);
    expect(labels(one(2069))).toEqual(["Higher humidity", "Lower wind speed"]);
    expect(labels(one(2068))).toEqual(["Higher humidity"]);
    expect(labels(one(4760))).toEqual([]);
    expect(labels(two(1024))).toEqual([]);
    expect(labels(two(1025))).toEqual(["Higher temperature"]);
    expect(labels(two(4499))).toEqual([]);
  });

  it("shades the regions shown on the board without changing eliminations or reset bounds", () => {
    for (const [stateAt, at, shaded, clear] of [
      [one, 487, PLACES.milan, PLACES.rome],
      [one, 2069, [14.12, 40.82], PLACES.torreDelGreco],
      [two, 1025, [15.55, 41.46], [16.25, 39.3]],
    ] as const) {
      const before = stateAt(at - 1);
      const after = stateAt(at);
      expect(after.investigation).toBe(before.investigation);
      const bands = after.timeline.weatherAreas.at(-1)!.data.features;
      const depth = (point: readonly [number, number]) =>
        bands.filter(({ geometry }) => inRing([...point], geometry.coordinates[0]! as Coordinate[])).length;
      expect(depth(shaded)).toBeGreaterThan(1);
      expect(depth(clear)).toBe(0);
    }
  });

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

  it("shades the Naples airport match and reveals the Capua hiding zone at endgame", () => {
    const before = three(1850.49);
    expect(before.investigation.constraints).toEqual([]);
    const matching = three(1850.5);
    const map = investigate(matching);
    expect(matching.investigation.constraints).toHaveLength(1);
    expect(eliminates(map, PLACES.rome)).toBe(true);
    expect(eliminates(map, PLACES.eboli)).toBe(true);
    expect(eliminates(map, [...STATIONS.Capua!])).toBe(false);
    expect(three(3489.5).investigation.zone).toBeNull();
    const endgame = three(3490);
    expect(endgame.timeline.endgame).toBe(true);
    expect(endgame.investigation.zone).not.toBeNull();
    expect(eliminates(investigate(endgame), PLACES.naples)).toBe(true);
    expect(eliminates(investigate(endgame), [...STATIONS.Capua!])).toBe(false);
    expect(three(1850.49).investigation).toEqual(before.investigation);
  });

  it("never eliminates the hider's station", () => {
    // Just inland, so the simplified coastline cannot decide the result.
    const spots = {
      "sam-1": [14.7281, 40.6755], "adam-1": [14.4875, 40.6292], "ben-1": STATIONS.Capua!,
    } as const;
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

  it("follows the board's rounded northern limit and island divides for the sea match", () => {
    const area = investigate(one(606));
    expect(eliminates(area, [10.33, 44.8])).toBe(true); // Parma
    expect(eliminates(area, PLACES.florence)).toBe(false);
    expect(eliminates(area, [8.8, 40.3])).toBe(true); // Western Sardinia
    expect(eliminates(area, [9.03, 40.3])).toBe(false);
    expect(eliminates(area, [13, 37.78])).toBe(false); // Northwestern Sicily
    expect(eliminates(area, [13, 37.58])).toBe(true);
  });

  it("splits the 50-mile thermometer at equal distance from Roma Termini and the board coordinates", () => {
    // At 13.1°E the distances to Roma Termini and 41°32′53″N 13°19′49″E
    // are equal at 41.962677°N. Check both sides within a few metres.
    const area = investigate(one(1196));
    expect(eliminates(area, [13.1, 41.96271])).toBe(true);
    expect(eliminates(area, [13.1, 41.96264])).toBe(false);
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

  it("fits the one-mile-wide hiding zone when the graphic appears, including on rewind", () => {
    expect(two(2751).investigation.zone).toBeNull(); // A missing interior gives a null answer.
    for (const [stateAt, reveal, arrival, station] of [
      [one, 4051, 4054.033333, "Vietri sul Mare-Amalfi"],
      [two, 3472.733333, 3517.566667, "Positano"],
    ] as const) {
      const [lng, lat] = STATIONS[station]!;
      const state = stateAt(reveal);
      expect(state.timeline.endgame).toBe(true);
      const zone = state.investigation.zone!;
      const [[west, south], [east, north]] = zone.bounds;
      expect((west + east) / 2).toBeCloseTo(lng, 5);
      expect((south + north) / 2).toBeCloseTo(lat, 5);
      expect((north - south) * 69.1).toBeCloseTo(1, 2);
      expect(zone.outline.at(-1)).toEqual(zone.outline[0]);
      expect(state.investigation.constraints).toContainEqual({ areas: [zone.ring], eliminates: "outside" });
      expect(stateAt(arrival).investigation.zone).toBe(zone);
      const before = stateAt(reveal - 0.001);
      expect(before.timeline.endgame).toBe(false);
      expect(before.investigation.zone).toBeNull();
    }
    expect(one(4760).investigation.zone).toBeNull();
    expect(two(4499).investigation.zone).toBeNull();
  });

  it("cuts the quarter-mile miss out of the west side only after the answer", () => {
    const west: Coordinate = [14.479, 40.6295];
    const waiting = two(4040).investigation;
    expect(two(4220.64).investigation).toBe(waiting);
    const answered = two(4220.65);
    expect(answered.investigation.zone?.bounds).toEqual(waiting.zone?.bounds);
    const area = investigate(answered);
    expect(eliminates(area, west)).toBe(true);
    // Check the eastern edge of the circle at about 400 m from its center.
    expect(eliminates(area, [14.4834, 40.6295])).toBe(true);
    expect(eliminates(area, [14.484, 40.6295])).toBe(false);
    expect(eliminates(area, [14.49, 40.6295])).toBe(false);
    expect(eliminates(investigate(two(4220.64)), west)).toBe(false);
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

describe("Hider’s hand", () => {
  it("shows only revealed holdings, consumes a copied veto and rewinds", () => {
    expect(one(281).hand.size).toBe(0);
    expect(one(282).hand.cards.get("veto-question")).toBe(1);
    expect(one(497).hand).toBe(one(382).hand);
    expect(one(500).hand.cards.get("duplicate-another-card")).toBe(1);
    expect(one(775).hand.cards.get("veto-question")).toBe(2);
    expect(one(776).hand.cards.get("veto-question")).toBe(1);
    expect(one(776).hand.cards.has("duplicate-another-card")).toBe(false);
    expect(one(774).hand.cards.get("duplicate-another-card")).toBe(1);
  });

  it("follows Sam’s montage, replacements and declined draws", () => {
    expect(one(2162).hand).toMatchObject({ size: 6, limit: 6 });
    expect(one(2163).hand).toMatchObject({ size: 5, limit: 7 });
    expect(one(2165).hand.size).toBe(3);
    expect(one(2166).hand.cards.get("15-minute-bonus")).toBe(2);
    expect(one(2167).hand.size).toBe(6);
    expect(one(2352).hand).toBe(one(2765).hand);
    expect(one(2966).hand.cards.has("10-minute-bonus")).toBe(false);
    expect(one(2966).hand.cards.get("veto-question")).toBe(2);
    expect(one(4403).hand.cards.get("10-minute-bonus")).toBe(1);
    expect(one(4561).hand.cards.has("veto-question")).toBe(false);
    expect(Object.fromEntries(one(4750).hand.cards)).toEqual({
      "10-minute-bonus": 1, "15-minute-bonus": 2, "30-minute-bonus": 2, "40-minute-bonus": 1,
    });
  });

  it("resets at handoff and carries the same run across episodes", () => {
    expect(one(4760).hand).toMatchObject({ size: 0, limit: 6 });
    expect(two(0).hand).toBe(one(4760).hand);
    expect(two(395).hand.cards.get("veto-question")).toBe(1);
    expect(two(1166).hand.cards.has("veto-question")).toBe(false);
    expect(two(1292).hand.cards.get("randomize-question")).toBe(1);
    expect(two(1918).hand.cards.has("randomize-question")).toBe(false);
    expect(two(2745).hand.size).toBe(6);
    expect(two(4499).hand).toMatchObject({ size: 0, limit: 6 });
  });

  it("applies both simultaneous expansions and resolves Adam’s scoring cards only when shown", () => {
    expect(two(4144.247).hand.cards.get("draw-1-expand-hand")).toBe(2);
    expect(two(4145.5).hand).toMatchObject({ size: 6, limit: 8 });
    expect(two(4331).hand.cards.get("20-minute-bonus")).toBe(1);
    expect(two(4380).hand).toMatchObject({ size: 8, limit: 9 });
    expect(two(4457).hand.cards.get("duplicate-another-card")).toBe(2);
    expect(two(4458).hand.cards.get("60-minute-bonus")).toBe(3);
    expect(two(4486).hand.cards.get("random-time-bonus")).toBe(1);
    expect(Object.fromEntries(two(4487).hand.cards)).toEqual({
      "20-minute-bonus": 1, "30-minute-bonus": 1, "45-minute-bonus": 1,
      "50-minute-bonus": 1, "60-minute-bonus": 3, "curse-of-the-snack-zone": 1,
    });
  });
});
