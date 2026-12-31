import { expect, it } from "vitest";
import episode from "./episode-3.json";
import { readRunClock } from "./run-clock";

const [ben, adam] = episode.runs;
const clock = (at: number) => readRunClock(ben.clockAnchors, { episode: episode.episode, at });

it("follows Ben’s four backward cuts and freezes overnight and at the catch", () => {
  const fps = episode.coverage.framesPerSecond;
  let end = 0;
  let matched = 0;
  let previous = -1;
  const cuts: number[] = [];
  for (const anchor of ben.clockAnchors) {
    const first = Math.round(anchor.timestamp.at * fps);
    expect(first).toBeGreaterThanOrEqual(end);
    end = Math.round(anchor.continuousUntil.at * fps);
    expect(end).toBeGreaterThan(first);
    if (anchor.elapsedSeconds < previous) cuts.push(first);
    matched += end - first;
    previous = anchor.elapsedSeconds + Math.floor((end - first - 1) / fps);
  }
  expect(matched).toBe(episode.coverage.clockFramesMatched);
  expect(cuts).toEqual([19768, 34945, 48503, 62613]);
  expect(clock(74)).toBeNull();
  expect(clock(1050)?.elapsedSeconds).toBe(6698);
  expect(clock(1100)?.elapsedSeconds).toBe(6698);
  expect(clock(1101)?.elapsedSeconds).toBe(6699);
  expect(clock(48496 / fps)?.elapsedSeconds).toBe(16585);
  expect(clock(48503 / fps)?.elapsedSeconds).toBe(12461);
  expect(clock(ben.caught!.at)?.elapsedSeconds).toBe(34127);
  expect(clock(3900)?.elapsedSeconds).toBe(ben.durationSeconds);
  expect(adam.clockAnchors).toEqual([]);
  expect(adam.hideTimeRemaining!.at(-1)?.seconds).toBe(0);
});

it("pairs each question with one response and keeps vetoes free of location clues", () => {
  const asks = episode.events.filter(event => event.kind === "ask");
  const responses = episode.events.filter(event => ["answer", "veto"].includes(event.kind));
  expect(asks).toHaveLength(11);
  expect(responses).toHaveLength(asks.length);
  expect(new Set(asks.map(event => event.askId)).size).toBe(asks.length);
  for (const ask of asks) {
    expect(episode.questionBank.map(q => q.id)).toContain(ask.questionId);
    const matches = responses.filter(event => event.askId === ask.askId);
    expect(matches).toHaveLength(1);
    const [response] = matches;
    expect(response.questionId).toBe(ask.questionId);
    expect(response.timestamp.at).toBeGreaterThan(ask.timestamp.at);
    if (response.kind === "veto") expect(response.areas).toEqual([]);
    if (response.photoPath) expect(response.photoFrame!.at).toBeGreaterThanOrEqual(response.timestamp.at);
  }
  expect(responses.filter(event => event.photoPath)).toHaveLength(8);
  expect(responses.filter(event => event.kind === "veto")).toHaveLength(2);
});

it("accounts for Fortuna’s casting cost and Ben’s final hand", () => {
  const hand: string[] = [];
  for (const event of episode.events) {
    if (event.runId !== ben.id || event.kind !== "card") continue;
    hand.push(...event.adds ?? []);
    if (event.action === "keep") hand.push(event.cardId!);
    if (event.action === "play" || event.action === "discard") {
      const index = hand.indexOf(event.cardId!);
      expect(index, event.detail).toBeGreaterThanOrEqual(0);
      hand.splice(index, 1);
    }
    expect(hand.length).toBeLessThanOrEqual(6);
  }
  expect(hand).toEqual(["45-minute-bonus", "discard-1-draw-2"]);
  expect(ben.bonusSeconds).toBe(45 * 60);
  expect(ben.durationSeconds! + ben.bonusSeconds!).toBe(36827);
});
