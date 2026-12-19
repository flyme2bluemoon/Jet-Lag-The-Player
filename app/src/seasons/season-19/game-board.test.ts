import { describe, expect, it } from "vitest";
import {
  resolveOccupiedOutlines,
  resolvePrefectureUnlocks,
  resolveTeamLocations,
  resolveTrackerBounds,
} from "./game-board";
import { seasonNineteenTeamIds } from "./team-data";
import { seasonNineteenPlaces, seasonNineteenTeamLocations } from "./timeline-data";

describe("Season 19 game board projections", () => {
  it("starts both teams stationary at Nishi-Ōyama in unlocked Kagoshima", () => {
    const locations = resolveTeamLocations({ episode: "episode-1", at: 0 });
    const unlocks = resolvePrefectureUnlocks({ episode: "episode-1", at: 0 });
    const outlines = resolveOccupiedOutlines(locations, unlocks);

    expect(locations["sam-ben"]).toMatchObject({
      kind: "stationary",
      place: "nishi-oyama-station",
      prefecture: "Kagoshima",
      label: "Nishi-Ōyama",
    });
    expect(locations["adam-tom"]).toMatchObject({
      kind: "stationary",
      place: "nishi-oyama-station",
      prefecture: "Kagoshima",
      label: "Nishi-Ōyama",
    });
    expect(unlocks.fills.size).toBe(0);
    expect(outlines["sam-ben"]).toBe("Kagoshima");
    expect(outlines["adam-tom"]).toBe("Kagoshima");
  });

  it("cuts directly from the cultural experience to Sengan-en Station", () => {
    const labelAt = (at: number) =>
      resolveTeamLocations({ episode: "episode-1", at })["sam-ben"].label;

    expect(labelAt(589)).toBe("Kagoshima-Chūō → Kagoshima Cultural Experience");
    expect(labelAt(914)).toBe("Kagoshima Cultural Experience");
    expect(labelAt(1435.99)).toBe("Kagoshima Cultural Experience");
    expect(labelAt(1436)).toBe("Sengan-en");
    expect(labelAt(1503)).toBe("Sengan-en");
    expect(labelAt(1504)).toBe("Sengan-en → Kagoshima-Chūō");
  });

  it("keeps both teams together on the first train through arrival", () => {
    for (const team of seasonNineteenTeamIds) {
      const locationAt = (at: number) =>
        resolveTeamLocations({ episode: "episode-1", at })[team];
      expect(locationAt(184)).toMatchObject({ place: "nishi-oyama-station" });
      expect(locationAt(185)).toMatchObject({ mode: "train" });
      expect(locationAt(457)).toMatchObject({ mode: "train" });
      expect(locationAt(458)).toMatchObject({ place: "kagoshima-chuo-station" });
    }
  });

  it("tracks the returns from Round 1 Stadium and Iso Beach through boarding", () => {
    const locations = (at: number) => resolveTeamLocations({ episode: "episode-1", at });
    expect(locations(3235)["sam-ben"]).toMatchObject({
      mode: "walking",
      to: "kumamoto-station",
    });
    expect(locations(3456)["sam-ben"]).toMatchObject({ place: "kumamoto-station" });
    expect(locations(3510)["adam-tom"]).toMatchObject({ mode: "walking" });
    expect(locations(3511)["adam-tom"]).toMatchObject({ place: "sengan-en-station" });
    expect(locations(3605)["adam-tom"]).toMatchObject({ place: "sengan-en-station" });
    expect(locations(3606)["adam-tom"]).toMatchObject({ mode: "train" });
  });

  it("shows the trip to Kokura via Hakata on the Nishitetsu line east of Saga", () => {
    const locationAt = (at: number) =>
      resolveTeamLocations({ episode: "episode-1", at })["sam-ben"];
    for (const at of [3869, 3898]) {
      const trip = locationAt(at);
      expect(trip).toMatchObject({
        kind: "in-transit",
        label: "Ōmuta → Hakata → Kokura",
        prefecture: "Fukuoka",
        transfer: "hakata-station",
        to: "kokura-station",
      });
      if (trip.kind !== "in-transit") continue;
      expect(trip.route).toContainEqual(seasonNineteenPlaces["hakata-station"].coordinate);
      // Nishitetsu runs through Ogōri, east of the JR tracks through Tosu.
      const ogori = trip.route.filter(([, lat]) => lat > 33.37 && lat < 33.41);
      expect(ogori.length).toBeGreaterThan(0);
      expect(ogori.every(([lon]) => lon > 130.54)).toBe(true);
    }
    expect(locationAt(4041)).toMatchObject({ place: "hakata-station" });
    expect(locationAt(4055)).toMatchObject({ label: "Hakata → Kokura" });
    expect(locationAt(4306)).toMatchObject({ place: "kokura-station" });
  });

  it("carries the train to Mojikō across the episode break", () => {
    for (const timestamp of [
      { episode: "episode-1", at: 4579 },
      { episode: "episode-2", at: 0 },
    ] as const) {
      expect(resolveTeamLocations(timestamp)["sam-ben"]).toMatchObject({
        mode: "train",
        from: "kokura-station",
        to: "mojiko-station",
      });
    }
  });

  it("follows the Ibusuki coast before turning west toward Kagoshima", () => {
    const locations = resolveTeamLocations({ episode: "episode-1", at: 200 });
    const samBen = locations["sam-ben"];

    expect(samBen.kind).toBe("in-transit");
    if (samBen.kind !== "in-transit") return;
    expect(samBen).toMatchObject({
      from: "nishi-oyama-station",
      to: "kagoshima-chuo-station",
      prefecture: "Kagoshima",
    });
    expect(samBen.route.some(([lon, lat]) => lon > 130.62 && lat < 31.26)).toBe(true);
    expect(samBen.route.some(([lon, lat]) => lon < 130.51 && lat > 31.45)).toBe(true);
  });

  it("connects every transit event to its place pins along a mapped route", () => {
    for (const team of seasonNineteenTeamIds) {
      for (const event of seasonNineteenTeamLocations[team]) {
        if (event.kind !== "in-transit") continue;
        const state = resolveTeamLocations(event)[team];
        expect(state.kind).toBe("in-transit");
        if (state.kind !== "in-transit") continue;
        expect(state.route[0]).toEqual(seasonNineteenPlaces[event.from].coordinate);
        const destination = "onwardTo" in event ? event.onwardTo : event.to;
        expect(state.route.at(-1)).toEqual(seasonNineteenPlaces[destination].coordinate);
        expect(state.route.length).toBeGreaterThan(2);
      }
    }
  });

  it("takes the ferry out of Usuki Bay without driving up to Saganoseki", () => {
    const trip = resolveTeamLocations({ episode: "episode-2", at: 1003 })["adam-tom"];
    expect(trip.kind).toBe("in-transit");
    if (trip.kind !== "in-transit") return;
    expect(trip.mode).toBe("ferry");
    expect(trip.route.some(([lon, lat]) => lon < 131.9 && lat > 33.2)).toBe(false);
    expect(trip.route.some(([lon, lat]) => lon > 132.3 && lat > 33.43)).toBe(true);
  });

  it("uses the expressway corridor on both Suganuma trips", () => {
    for (const at of [791, 2408]) {
      const trip = resolveTeamLocations({ episode: "episode-6", at })["adam-tom"];
      expect(trip.kind).toBe("in-transit");
      if (trip.kind !== "in-transit") continue;
      expect(trip.route.some(([lon, lat]) => lon > 136.89 && lat > 36.62)).toBe(true);
    }
  });

  it("projects complete tracker states throughout Episode 3", () => {
    const opening = resolveTeamLocations({ episode: "episode-3", at: 0 });
    const ending = resolveTeamLocations({ episode: "episode-3", at: 3604 });

    expect(opening["sam-ben"]).toMatchObject({
      kind: "stationary",
      place: "saijo-station",
      coordinate: [132.7436714, 34.4313263],
    });
    expect(opening["adam-tom"]).toMatchObject({
      kind: "stationary",
      place: "matsuyama-city-station-area",
      coordinate: [132.7636738, 33.8362664],
    });
    expect(ending["sam-ben"]).toMatchObject({
      kind: "stationary",
      place: "japanese-farmhouses-museum-house",
      coordinate: [135.4885791, 34.7787771],
    });
    expect(ending["adam-tom"]).toMatchObject({
      kind: "stationary",
      place: "japanese-farmhouses-museum-house",
      coordinate: [135.4885791, 34.7787771],
    });
  });

  it("outlines Kumamoto during the Shinkansen ride without unlocking it", () => {
    const at = (at: number) => {
      const timestamp = { episode: "episode-1", at } as const;
      const locations = resolveTeamLocations(timestamp);
      const unlocks = resolvePrefectureUnlocks(timestamp);
      return { locations, unlocks, outlines: resolveOccupiedOutlines(locations, unlocks) };
    };
    const before = at(2049);
    expect(before.outlines["sam-ben"]).toBeNull();
    const crossing = at(2049.1);
    expect(crossing.outlines).toEqual({ "sam-ben": "Kumamoto", "adam-tom": "Kagoshima" });
    expect(crossing.unlocks.fills.has("Kumamoto")).toBe(false);
    expect(crossing.locations["sam-ben"]).toMatchObject({
      mode: "shinkansen",
      to: "shin-yatsushiro-station",
    });
    expect(at(2100).locations).toBe(crossing.locations);
    expect(at(2221).outlines["sam-ben"]).toBe("Kumamoto");
    expect(at(2049).outlines).toEqual(before.outlines);
  });

  it("follows intermediate prefectures without changing trains or awarding unlocks", () => {
    const at = (seconds: number) => {
      const timestamp = { episode: "episode-3", at: seconds } as const;
      const locations = resolveTeamLocations(timestamp);
      const unlocks = resolvePrefectureUnlocks(timestamp);
      return resolveOccupiedOutlines(locations, unlocks)["adam-tom"];
    };
    expect(at(887.5)).toBeNull();
    expect(at(887.6)).toBe("Kagawa");
    expect(at(1259)).toBeNull();
    expect(at(1458.4)).toBe("Okayama");
    expect(at(887.6)).toBe("Kagawa");
  });

  it("updates both Kyoto outlines separately, including on rewind", () => {
    const at = (seconds: number) => {
      const timestamp = { episode: "episode-4", at: seconds } as const;
      return resolveOccupiedOutlines(
        resolveTeamLocations(timestamp),
        resolvePrefectureUnlocks(timestamp),
      );
    };
    expect(at(1555.8)).toEqual({ "sam-ben": null, "adam-tom": "Kyoto" });
    expect(at(1619)).toEqual({ "sam-ben": "Kyoto", "adam-tom": "Kyoto" });
    expect(at(1846.4)).toEqual({ "sam-ben": "Kyoto", "adam-tom": null });
    expect(at(1555.7)).toEqual({ "sam-ben": null, "adam-tom": null });
  });

  it("applies the next episode's crossings only after playback reaches them", () => {
    const train = (at: number) =>
      resolveTeamLocations({ episode: "episode-6", at })["sam-ben"];
    expect(train(0).prefecture).toBe("Gifu");
    expect(train(271.3).prefecture).toBe("Shizuoka");
    expect(train(798.2)).toMatchObject({ kind: "in-transit", prefecture: "Kanagawa" });
    expect(train(0).prefecture).toBe("Gifu");
  });

  it("fills unlocked prefectures and drops outline once unlocked", () => {
    const before = resolvePrefectureUnlocks({ episode: "episode-1", at: 1290 });
    const after = resolvePrefectureUnlocks({ episode: "episode-1", at: 1291 });
    const locations = resolveTeamLocations({ episode: "episode-1", at: 1291 });
    const outlines = resolveOccupiedOutlines(locations, after);

    expect(before.fills.has("Kagoshima")).toBe(false);
    expect(after.fills.get("Kagoshima")).toEqual({
      kind: "single",
      team: "sam-ben",
    });
    expect(outlines["sam-ben"]).toBeNull();
    expect(outlines["adam-tom"]).toBe("Kagoshima");
  });

  it("stripes a prefecture unlocked by both teams", () => {
    const unlocks = resolvePrefectureUnlocks({ episode: "episode-1", at: 3386 });

    expect(unlocks.fills.get("Kagoshima")).toEqual({ kind: "striped" });
    expect(unlocks.fills.get("Kumamoto")).toEqual({
      kind: "single",
      team: "sam-ben",
    });
  });

  it("outlines Miyazaki while Adam & Tom are there without an unlock", () => {
    const locations = resolveTeamLocations({ episode: "episode-1", at: 4763 });
    const unlocks = resolvePrefectureUnlocks({ episode: "episode-1", at: 4763 });
    const outlines = resolveOccupiedOutlines(locations, unlocks);

    expect(locations["adam-tom"]).toMatchObject({
      kind: "stationary",
      place: "miyazaki-shrine",
      prefecture: "Miyazaki",
    });
    expect(outlines["adam-tom"]).toBe("Miyazaki");
  });

  it("frames stationary pins and whole in-transit routes", () => {
    expect(resolveTrackerBounds([])).toBeNull();

    const start = resolveTeamLocations({ episode: "episode-1", at: 0 });
    const pin = seasonNineteenTeamIds.map((team) => start[team]);
    const [stationary] = pin;
    if (stationary?.kind !== "stationary") throw new Error("expected a pin");
    const [longitude, latitude] = stationary.coordinate;
    expect(resolveTrackerBounds(pin)).toEqual([
      [longitude, latitude],
      [longitude, latitude],
    ]);

    const departing = resolveTeamLocations({ episode: "episode-1", at: 1700 });
    const states = seasonNineteenTeamIds.map((team) => departing[team]);
    const bounds = resolveTrackerBounds(states)!;
    const covered = states.flatMap((state) =>
      state.kind === "stationary" ? [state.coordinate] : state.route,
    );
    expect(states.some((state) => state.kind === "in-transit")).toBe(true);
    for (const [lng, lat] of covered) {
      expect(lng).toBeGreaterThanOrEqual(bounds[0][0]);
      expect(lat).toBeGreaterThanOrEqual(bounds[0][1]);
      expect(lng).toBeLessThanOrEqual(bounds[1][0]);
      expect(lat).toBeLessThanOrEqual(bounds[1][1]);
    }
    expect(covered).toContainEqual([bounds[0][0], expect.any(Number)]);
    expect(covered).toContainEqual([bounds[1][0], expect.any(Number)]);
  });
});
