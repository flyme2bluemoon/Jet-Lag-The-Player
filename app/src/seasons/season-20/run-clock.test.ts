import { expect, it } from "vitest";
import episode from "./episode-1.json";
import episodeTwo from "./episode-2.json";
import { readRunClock } from "./run-clock";

const at = (at: number) => ({ episode: "episode-1", at });
const anchors = [
  { timestamp: at(10), elapsedSeconds: 60, continuousUntil: at(15) },
  { timestamp: at(20), elapsedSeconds: 300 },
];

it("advances with footage, holds the last visible second at a cut and rewinds", () => {
  expect(readRunClock(anchors, at(9))).toBeNull();
  expect(readRunClock(anchors, at(15))).toEqual({ elapsedSeconds: 64, lastKnown: true });
  expect(readRunClock(anchors, at(20))).toEqual({ elapsedSeconds: 300, lastKnown: false });
  expect(readRunClock(anchors, at(90))).toEqual({ elapsedSeconds: 300, lastKnown: true });
  expect(readRunClock(anchors, at(12.75))).toEqual({ elapsedSeconds: 62, lastKnown: false });
  expect(readRunClock(anchors, { episode: "episode-2", at: 12 })).toBeNull();
});

it("holds the last visible tick without flashing Last shown in sub-second gaps across both episodes", () => {
  for (const record of [episode, episodeTwo]) {
    const readings = record.runs[0].clockAnchors;
    for (const [index, reading] of readings.entries()) {
      const end = reading.continuousUntil;
      const next = readings[index + 1]?.timestamp;
      if (!next || next.at <= end.at) continue;
      const previous = readRunClock(readings, { ...end, at: end.at - 1 / 30 });
      for (const at of [end.at, next.at - 1 / 30]) {
        expect(readRunClock(readings, { ...end, at })).toEqual({
          elapsedSeconds: previous?.elapsedSeconds,
          lastKnown: Math.round((next.at - end.at) * 30) >= 30,
        });
      }
    }
  }
});

it("keeps Sam's elapsed time through both flashbacks and excludes bonuses", () => {
  const [sam] = episode.runs;
  const clock = (seconds: number) => readRunClock(sam.clockAnchors, at(seconds));
  expect(clock(2880)).toEqual({ elapsedSeconds: 32673, lastKnown: true });
  expect(clock(3760)).toEqual({ elapsedSeconds: 44298, lastKnown: true });
  expect(clock(4756)?.elapsedSeconds).toBe(sam.durationSeconds);
  expect(clock(1036.5)?.elapsedSeconds).toBe(2 * 3600 + 25 * 60 + 6);
});

it("links every ask to exactly one later response and keeps vetoes off the elimination map", () => {
  const responses = episode.events.filter(({ kind }) => kind === "answer" || kind === "veto");
  for (const ask of episode.events.filter(({ kind }) => kind === "ask")) {
    const matches = responses.filter(({ askId }) => askId === ask.askId);
    expect(matches).toHaveLength(1);
    expect(matches[0].timestamp.at).toBeGreaterThan(ask.timestamp.at);
    expect(matches[0].questionId).toBe(ask.questionId);
    if (matches[0].kind === "veto") expect(matches[0].areas).toEqual([]);
  }
});

it("matches each visible tick and holds it through the next cut", () => {
  const [sam] = episode.runs;
  const fps = episode.coverage.framesPerSecond;
  let matched = 0;
  let previous = -1;
  for (const anchor of sam.clockAnchors) {
    const first = Math.round(anchor.timestamp.at * fps);
    const end = Math.round(anchor.continuousUntil.at * fps);
    expect(first).toBeGreaterThanOrEqual(previous);
    expect(end).toBeGreaterThan(first);
    for (let frame = first; frame < end; frame += fps) {
      const elapsedSeconds = anchor.elapsedSeconds + (frame - first) / fps;
      expect(readRunClock(sam.clockAnchors, at(frame / fps))).toEqual({
        elapsedSeconds, lastKnown: false,
      });
    }
    matched += end - first;
    previous = end;
  }
  expect(matched).toBe(episode.coverage.clockFramesMatched);
  expect(readRunClock(sam.clockAnchors, at(3599))?.elapsedSeconds).toBe(43200);
  expect(readRunClock(sam.clockAnchors, at(4724.75))?.elapsedSeconds).toBe(54803);
  expect(readRunClock(sam.clockAnchors, at(141743 / fps))?.elapsedSeconds).toBe(54804);
});

const at2 = (at: number) => ({ episode: "episode-2", at });

it("follows the visible timer through overlapping shots and holds only during the gap", () => {
  const clock = (frame: number) => readRunClock(episodeTwo.runs[0].clockAnchors, at2(frame / 30));
  expect(clock(17107)).toEqual({ elapsedSeconds: 2782, lastKnown: false });
  expect(clock(17108)).toEqual({ elapsedSeconds: 2778, lastKnown: false });
  expect(clock(17129)).toEqual({ elapsedSeconds: 2779, lastKnown: false });
  expect(clock(17219)).toEqual({ elapsedSeconds: 2782, lastKnown: false });
  expect(clock(31723)).toEqual({ elapsedSeconds: 9672, lastKnown: true });
  expect(clock(31724)).toEqual({ elapsedSeconds: 9636, lastKnown: false });
  expect(clock(1064 * 30)).toEqual({ elapsedSeconds: 9646, lastKnown: false });
  expect(clock(32113)).toEqual({ elapsedSeconds: 9656, lastKnown: false });
});

it("matches Adam's visible ticks and steps back only at the two verified cuts", () => {
  const [adam] = episodeTwo.runs;
  const fps = episodeTwo.coverage.framesPerSecond;
  let matched = 0;
  let previousFrame = -1;
  let previousElapsed = -1;
  const backwardCuts: number[] = [];
  for (const anchor of adam.clockAnchors) {
    const first = Math.round(anchor.timestamp.at * fps);
    const end = Math.round(anchor.continuousUntil.at * fps);
    expect(first).toBeGreaterThanOrEqual(previousFrame);
    expect(end).toBeGreaterThan(first);
    if (anchor.elapsedSeconds < previousElapsed) backwardCuts.push(first);
    for (let frame = first; frame < end; frame += fps) {
      expect(readRunClock(adam.clockAnchors, at2(frame / fps))).toEqual({
        elapsedSeconds: anchor.elapsedSeconds + (frame - first) / fps, lastKnown: false,
      });
    }
    matched += end - first;
    previousFrame = end;
    previousElapsed = anchor.elapsedSeconds + Math.floor((end - 1 - first) / fps);
  }
  expect(backwardCuts).toEqual([17108, 31724]);
  expect(matched).toBe(episodeTwo.coverage.clockFramesMatched);
});

it("holds Adam's clock through the overnight rest and the catch", () => {
  const [adam, ben] = episodeTwo.runs;
  const clock = (seconds: number) => readRunClock(adam.clockAnchors, at2(seconds));
  expect(clock(adam.start!.at - 1 / 30)).toBeNull();
  expect(clock(adam.start!.at)).toEqual({ elapsedSeconds: 0, lastKnown: false });
  for (const second of [1996, 2020, 2024]) {
    expect(clock(second)?.elapsedSeconds).toBe(4 * 3600 + 26 * 60 + 48);
  }
  expect(clock(2028)).toEqual({ elapsedSeconds: 4 * 3600 + 26 * 60 + 52, lastKnown: false });
  expect(clock(adam.caught!.at - 1 / 30)?.elapsedSeconds).toBe(adam.durationSeconds! - 1);
  expect(clock(adam.caught!.at)?.elapsedSeconds).toBe(adam.durationSeconds);
  expect(clock(4500)?.elapsedSeconds).toBe(10 * 3600 + 10 * 60 + 8);
  expect(adam.durationSeconds! + adam.bonusSeconds!).toBe(15 * 3600 + 35 * 60 + 8);
  expect(ben.clockAnchors).toEqual([]);
});

it("links Episode 2 asks to one response, randomized asks to their replacement and vetoes to no area", () => {
  const { events } = episodeTwo;
  const asks = events.filter(({ kind }) => kind === "ask");
  const responses = events.filter(({ kind }) => kind === "answer" || kind === "veto");
  expect(responses).toHaveLength(asks.length);
  expect(new Set(asks.map(({ askId }) => askId)).size).toBe(asks.length);
  for (const ask of asks) {
    const matches = responses.filter(({ askId }) => askId === ask.askId);
    expect(matches).toHaveLength(1);
    const [response] = matches;
    expect(response.timestamp.at).toBeGreaterThan(ask.timestamp.at);
    expect(response.questionId).toBe(ask.questionId);
    expect(episodeTwo.questionBank.map(({ id }) => id)).toContain(ask.questionId);
    if (response.kind === "veto") expect(response.areas).toEqual([]);
    if (response.replacedByAskId) {
      expect(response.areas).toEqual([]);
      const replacement = asks.find(({ askId }) => askId === response.replacedByAskId);
      expect(replacement?.replacesAskId).toBe(ask.askId);
      expect(replacement?.timestamp.at).toBeGreaterThan(response.timestamp.at);
    }
  }
  expect(asks.filter(({ replacesAskId }) => replacesAskId).map(({ askId }) => askId))
    .toEqual(["adam-1-three-trees", "adam-1-radar-10"]);
});

it("keeps Adam's hand within its limit and resolves it to his final bonus", () => {
  const hand = ["veto-question"];
  let capacity = 6;
  const drawn: string[] = [];
  for (const { action, cardId, detail } of episodeTwo.events) {
    if (action === "draw") {
      expect(hand.length, detail).toBeLessThanOrEqual(capacity);
      drawn.push(cardId!);
    } else if (action === "keep") {
      hand.push(cardId!);
    } else if (action === "discard" || action === "play" || action === "duplicate") {
      const index = hand.indexOf(cardId!);
      expect(index, detail).toBeGreaterThanOrEqual(0);
      hand.splice(index, 1);
      if (cardId === "draw-1-expand-hand") capacity += 1;
      if (action === "duplicate") hand.push("60-minute-bonus");
    }
  }
  expect(capacity).toBe(9);
  expect(drawn).toHaveLength(24);
  expect(hand.toSorted()).toEqual([
    "20-minute-bonus", "30-minute-bonus", "45-minute-bonus", "60-minute-bonus",
    "60-minute-bonus", "60-minute-bonus", "curse-of-the-snack-zone", "random-time-bonus",
  ]);
  const fixedMinutes = hand.reduce((sum, card) => sum + (Number.parseInt(card, 10) || 0), 0);
  const dieMinutes = 50;
  expect((fixedMinutes + dieMinutes) * 60).toBe(episodeTwo.runs[0].bonusSeconds);
});
