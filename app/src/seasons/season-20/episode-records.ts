import type { HideAndSeekPlayerId } from "@/components/episode/hide-and-seek/types";
import { seasonTwenty } from "@/data/season-20";
import { compareTimestamps } from "@/lib/timestamps";
import episodeOne from "./episode-1.json";
import episodeTwo from "./episode-2.json";
import episodeThree from "./episode-3.json";
import type { SeasonTwentyEpisodeTimestamp } from "./types";

export type QuestionCategory = "Matching" | "Radar" | "Thermometer" | "Weather" | "Photo";

type Question = {
  id: string;
  category: QuestionCategory;
  prompt: string;
  reward: string;
};

type RunRecord = {
  id: string;
  hider: string;
  seekers: readonly string[];
  hidingStation?: string;
  caught?: SeasonTwentyEpisodeTimestamp;
  durationSeconds?: number;
  bonusSeconds?: number;
  clockAnchors: readonly {
    timestamp: SeasonTwentyEpisodeTimestamp;
    elapsedSeconds: number;
    continuousUntil?: SeasonTwentyEpisodeTimestamp;
  }[];
  hideTimeRemaining?: readonly {
    timestamp: SeasonTwentyEpisodeTimestamp;
    seconds: number;
  }[];
};

/** One Run, joined across every Episode it appears in. */
export type Run = Omit<RunRecord, "hider" | "seekers" | "hideTimeRemaining"> & {
  hider: HideAndSeekPlayerId;
  seekers: readonly HideAndSeekPlayerId[];
  hideTimeRemaining: NonNullable<RunRecord["hideTimeRemaining"]>;
};

type SeasonTwentyEvent = {
  timestamp: SeasonTwentyEpisodeTimestamp;
  runId: string;
  kind:
    | "rule" | "location" | "travel" | "ask" | "answer" | "veto"
    | "card" | "deduction" | "rest" | "resume" | "caught" | "score";
  detail: string;
  seekersAt?: string;
  confirmsEndgame?: boolean;
  players?: readonly string[];
  transport?: string;
  from?: string;
  to?: string;
  action?: string;
  cardId?: string;
  adds?: readonly string[];
  removes?: readonly string[];
  questionId?: string;
  askId?: string;
  replacedByAskId?: string;
  weather?: {
    metric: string;
    unit: string;
    value: number;
    comparison: "higher" | "lower";
    referenceLocation: string;
  };
  photoFrame?: SeasonTwentyEpisodeTimestamp;
  photoPath?: string;
};

type EpisodeRecord = {
  questionBank: readonly Question[];
  runs: readonly RunRecord[];
  events: readonly SeasonTwentyEvent[];
};

const records = {
  "episode-1": episodeOne as EpisodeRecord,
  "episode-2": episodeTwo as EpisodeRecord,
  "episode-3": episodeThree as EpisodeRecord,
} satisfies Record<SeasonTwentyEpisodeTimestamp["episode"], EpisodeRecord>;

export function required<T>(value: T | undefined, field: string): T {
  if (value === undefined) throw new Error(`Season 20 record is missing ${field}.`);
  return value;
}

export function playerId(name: string): HideAndSeekPlayerId {
  const id = name.toLowerCase();
  if (id !== "sam" && id !== "adam" && id !== "ben") {
    throw new Error(`Unknown Season 20 player: ${name}`);
  }
  return id;
}

export const events = Object.values(records)
  .flatMap((record) => record.events)
  .toSorted((left, right) => compareTimestamps(seasonTwenty, left.timestamp, right.timestamp));

function joinRuns() {
  const runs = new Map<string, Run>();
  for (const record of Object.values(records).flatMap(({ runs }) => runs)) {
    const earlier = runs.get(record.id);
    runs.set(record.id, {
      ...earlier,
      ...record,
      hider: playerId(record.hider),
      seekers: record.seekers.map(playerId),
      clockAnchors: [...earlier?.clockAnchors ?? [], ...record.clockAnchors],
      hideTimeRemaining: [
        ...earlier?.hideTimeRemaining ?? [],
        ...record.hideTimeRemaining ?? [],
      ],
    });
  }
  return runs;
}

const runs = joinRuns();

export function getRun(runId: string) {
  return required(runs.get(runId), `run "${runId}"`);
}

export function getQuestion(
  episode: SeasonTwentyEpisodeTimestamp["episode"],
  questionId: string,
) {
  return required(
    records[episode].questionBank.find(({ id }) => id === questionId),
    `question "${questionId}"`,
  );
}
