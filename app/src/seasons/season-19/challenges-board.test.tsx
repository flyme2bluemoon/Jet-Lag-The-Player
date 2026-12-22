import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { ChallengesBoardCard } from "./challenges-board-card";
import { resolveChallengesBoard } from "./challenges-board";
import { resolveActiveChallenges } from "./active-challenges";
import { challengeDescriptionChanges, seasonNineteenChallengeEvents } from "./timeline-data";

const at = (seconds: number) => resolveChallengesBoard({ episode: "episode-1", at: seconds });

it("synchronizes reveals, completions, removals, and rewinds within five challenges", () => {
  expect(at(204)).toEqual([]);
  expect(at(205).map((challenge) => challenge.id)).toEqual(["catch-a-fish"]);
  expect(at(232)).toHaveLength(5);
  for (const event of seasonNineteenChallengeEvents) {
    expect(at(event.at).length).toBeLessThanOrEqual(5);
  }
  expect(at(1290).map((challenge) => challenge.id)).toContain("shoot-a-bullseye");
  expect(at(1291).map((challenge) => challenge.id)).not.toContain("shoot-a-bullseye");
  expect(at(1379).map((challenge) => challenge.id)).toContain("play-suikawari");
  expect(at(4416).map((challenge) => challenge.id)).toEqual([
    "catch-a-fish", "leave-prefecture-by-boat", "japan-scavenger-hunt",
  ]);
  expect(at(4529)).toHaveLength(5);
  expect(at(232).map((challenge) => challenge.id)).toContain("shoot-a-bullseye");
  expect(at(232)).toBe(at(1284));
  expect(at(0)).toEqual([]);
});

it("renders the visible challenge titles and card-pull rewards", () => {
  const challenges = at(232);
  const html = renderToStaticMarkup(createElement(ChallengesBoardCard, { challenges }));
  expect(html).toContain("Challenges Board");
  expect(html).not.toContain("5 / 5");
  expect(html.match(/<li /g)).toHaveLength(5);
  for (const challenge of challenges) {
    expect(html).toContain(`aria-label="${challenge.title}, ${challenge.cardPulls} card pulls"`);
    expect(html).not.toContain(challenge.description);
    expect(html).toContain(`>${challenge.cardPulls}</span>`);
  }
  expect(html).not.toContain("View rules");
  expect(html).not.toContain("Card pulls");
  expect(html).not.toContain("<svg");
  for (const seconds of [0, 205, 1291, 4416]) {
    const slots = renderToStaticMarkup(createElement(ChallengesBoardCard, { challenges: at(seconds) }));
    expect(slots.match(/<li /g)).toHaveLength(5);
    expect(slots.match(/aria-expanded="false"/g) ?? []).toHaveLength(at(seconds).length);
    expect(slots).not.toContain("Empty slot");
    expect(slots.match(/>\?<\/span>/g)).toHaveLength(5 - at(seconds).length);
    expect(slots.match(/data-slot="skeleton"/g)).toHaveLength(2 * (5 - at(seconds).length));
  }
});

it("keeps the Landscapes reveal intact until the Episode 3 graphic", () => {
  const landscape = (episode: "episode-2" | "episode-3", at: number) =>
    resolveChallengesBoard({ episode, at }).find((card) => card.id === "hide-at-japan-landscape");
  const reveal = landscape("episode-2", 1194);
  expect(reveal?.description).toContain("one partner must generate a number 2-10.");
  expect(landscape("episode-3", 540)?.description).toContain("must secretly generate");
  expect(landscape("episode-2", 1194)).toEqual(reveal);
});

it("updates the board and active attempts when a revised graphic appears, including on seek", () => {
  for (const change of challengeDescriptionChanges) {
    const { episode, at, challenge, description } = change;
    const before = { episode, at: at - 0.1 };
    const read = (timestamp: typeof before) =>
      resolveChallengesBoard(timestamp).find((card) => card.id === challenge)?.description;
    const original = read(before);
    expect(original, challenge).toBeDefined();
    expect(original, challenge).not.toBe(description);
    expect(read(change), challenge).toBe(description);
    for (const attempt of resolveActiveChallenges(change)) {
      if (attempt.challenge.id === challenge) {
        expect(attempt.challenge.description).toBe(description);
      }
    }
    expect(read(before), challenge).toBe(original);
  }
});
