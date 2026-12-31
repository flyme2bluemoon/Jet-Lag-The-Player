import { seasonTwenty } from "@/data/season-20";
import { compareTimestamps, createTimestampProjection } from "@/lib/timestamps";
import { events, required } from "./episode-records";
import type { SeasonTwentyEpisodeTimestamp } from "./types";

export const hiderCards = {
  "veto-question": "Veto Question",
  "randomize-question": "Randomize Question",
  "duplicate-another-card": "Duplicate Another Card",
  "discard-1-draw-2": "Discard 1, Draw 2",
  "discard-2-draw-3": "Discard 2, Draw 3",
  "draw-1-expand-hand": "Draw 1, Expand Maximum Hand Size by 1",
  "curse-of-the-bermuda-triangle": "Curse of the Bermuda Triangle",
  "curse-of-fortuna": "Curse of Fortuna",
  "curse-of-rochambeau": "Curse of Rochambeau",
  "curse-of-the-rail-tycoon": "Curse of the Rail Tycoon",
  "curse-of-the-snack-zone": "Curse of the Snack Zone",
  "random-time-bonus": "Random Time Bonus",
  "10-minute-bonus": "10 Minute Bonus",
  "15-minute-bonus": "15 Minute Bonus",
  "20-minute-bonus": "20 Minute Bonus",
  "30-minute-bonus": "30 Minute Bonus",
  "40-minute-bonus": "40 Minute Bonus",
  "45-minute-bonus": "45 Minute Bonus",
  "50-minute-bonus": "50 Minute Bonus",
  "60-minute-bonus": "60 Minute Bonus",
};

type CardId = keyof typeof hiderCards;

export type HiderHand = {
  cards: ReadonlyMap<CardId, number>;
  size: number;
  limit: number;
};

const changes = events.filter((event, index) =>
  event.runId !== events[index - 1]?.runId ||
  (event.kind === "card" && (event.adds || event.removes ||
    event.action === "keep" || event.action === "play" ||
    event.action === "discard" || event.action === "duplicate")),
);

function deriveHand(current: SeasonTwentyEpisodeTimestamp): HiderHand {
  const cards = new Map<CardId, number>();
  let runId: string | undefined;
  let limit = 6;

  function changeCount(id: string, delta: 1 | -1) {
    if (!Object.hasOwn(hiderCards, id)) throw new Error(`Unknown Hider card: ${id}`);
    const card = id as CardId;
    const count = (cards.get(card) ?? 0) + delta;
    if (count < 0) throw new Error(`${runId} does not hold ${id}`);
    if (count === 0) cards.delete(card);
    else cards.set(card, count);
  }

  for (const event of changes) {
    if (compareTimestamps(seasonTwenty, event.timestamp, current) > 0) break;
    if (runId !== event.runId) {
      runId = event.runId;
      cards.clear();
      limit = 6;
    }
    if (event.kind !== "card") continue;
    const { action, cardId } = event;
    if (action === "keep") changeCount(required(cardId, "cardId"), 1);
    if (action === "play" || action === "discard" || action === "duplicate") {
      changeCount(required(cardId, "cardId"), -1);
      if (action === "play" && cardId === "draw-1-expand-hand") limit++;
    }
    // Extra changes shown together, including copies and resolved bonus rolls.
    for (const id of event.removes ?? []) changeCount(id, -1);
    for (const id of event.adds ?? []) changeCount(id, 1);
  }
  return { cards, size: [...cards.values()].reduce((sum, count) => sum + count, 0), limit };
}

export const getHiderHand = createTimestampProjection({
  season: seasonTwenty,
  boundaries: changes.map(({ timestamp }) => timestamp),
  project: deriveHand,
});
