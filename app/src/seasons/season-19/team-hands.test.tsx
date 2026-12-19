import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { resolveTeamHands } from "./team-hands";
import { TeamHandsCard } from "./team-hands-card";
import { seasonNineteenHandEvents } from "./timeline-data";

it("waits for the selection and restores the hand when rewinding past a play", () => {
  const at = (seconds: number) =>
    resolveTeamHands({ episode: "episode-1", at: seconds });
  expect(at(1366)).toEqual({ "sam-ben": [], "adam-tom": [] });
  expect(at(1369)["sam-ben"]).toEqual(["shinkansen-45-minutes"]);
  expect(at(1369)).toBe(at(1700));
  expect(at(1715)["sam-ben"]).toEqual([]);
  expect(at(1369)["sam-ben"]).toEqual(["shinkansen-45-minutes"]);
  expect(at(0)["sam-ben"]).toEqual([]);
});

it("resolves transfers and immediately played cards in a single update", () => {
  const transfers = seasonNineteenHandEvents.filter(
    (event) => event.episode === "episode-6" && event.kind === "discarded" &&
      event.card !== "shinkansen-45-minutes-2",
  );
  expect(transfers).toHaveLength(2);
  for (const event of transfers) {
    const before = resolveTeamHands({ ...event, at: event.at - 0.01 });
    const after = resolveTeamHands(event);
    expect(before["adam-tom"]).toContain(event.card);
    expect(before["sam-ben"]).not.toContain(event.card);
    expect(after["adam-tom"]).not.toContain(event.card);
    expect(after["sam-ben"]).toContain(event.card);
  }
  const instant = seasonNineteenHandEvents.find(
    (event) => event.kind === "kept" && event.card === "curse-of-the-forgetful-2",
  )!;
  expect(resolveTeamHands(instant)["adam-tom"]).not.toContain(instant.card);
});

it("stamps duplicate tickets and counts each copy toward the hand limit", () => {
  const hands = resolveTeamHands({ episode: "episode-5", at: 0 });
  const html = renderToStaticMarkup(createElement(TeamHandsCard, { hands }));
  expect(html).toContain("Sam &amp; Ben");
  expect(html).toContain("Adam &amp; Tom");
  expect(html.match(/45 minutes/g)).toHaveLength(1);
  expect(html.match(/Any prefecture/g)).toHaveLength(1);
  expect(html.match(/×2/g)).toHaveLength(2);
  expect(html).not.toContain('<li aria-hidden="true"');
  expect(html).not.toContain("Golden Carriage");
});

it("shows a duration or name once and separates restrictions from the heading", () => {
  const html = renderToStaticMarkup(createElement(TeamHandsCard, {
    hands: {
      "sam-ben": ["shinkansen-45-minutes", "curse-magic-mirror", "dam-card"],
      "adam-tom": ["shinkansen-landlocked-prefecture", "unlock-kanto-prefecture"],
    },
  }));
  expect(html.match(/45 minutes/g)).toHaveLength(1);
  expect(html.match(/>Shinkansen</g)).toHaveLength(2);
  expect(html).not.toMatch(/>(Rail|Unlock|Curse|Special)</);
  expect(html).toContain("Unlock Prefecture");
  expect(html).toContain("Copy your opponents’ next unlock and reward");
  expect(html).toContain("Block a water-based challenge");
  expect(html.match(/Magic Mirror/g)).toHaveLength(1);
  expect(html.match(/Kantō/g)).toHaveLength(1);
  expect(html.match(/Dam/g)).toHaveLength(1);
  expect(html).toContain("From a landlocked prefecture");
});

it("leaves a blank slot for each unused space in both wallets", () => {
  const at = (seconds: number) =>
    renderToStaticMarkup(createElement(TeamHandsCard, {
      hands: resolveTeamHands({ episode: "episode-6", at: seconds }),
    }));
  const html = at(1800);
  expect(html.match(/<li aria-hidden="true"/g)).toHaveLength(4);
  expect(html).toContain("×2");
  expect(html).not.toMatch(/open slots|Episode 6|30:00/i);
  const empty = renderToStaticMarkup(createElement(TeamHandsCard, {
    hands: resolveTeamHands({ episode: "episode-1", at: 0 }),
  }));
  expect(empty.match(/<li aria-hidden="true"/g)).toHaveLength(10);
});

it("keeps the finale reward secret while its face is hidden", () => {
  const hand = (at: number) => resolveTeamHands({ episode: "finale", at })["sam-ben"];
  expect(hand(2458)).toEqual([]);
  expect(hand(2700)).toEqual(["curse-golden-carriage"]);
  expect(hand(2770)).toEqual([]);
  expect(hand(2458)).toEqual([]);
});
