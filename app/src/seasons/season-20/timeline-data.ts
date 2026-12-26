import type { HideAndSeekPlayerId } from "@/components/episode/hide-and-seek/types";
import { seasonTwenty } from "@/data/season-20";
import {
  compareTimestamps,
  createTimestampProjection,
  type EpisodeTimestamp,
} from "@/lib/timestamps";
import {
  events,
  getQuestion,
  getRun,
  required,
  type QuestionCategory,
  type Run,
} from "./episode-records";
import type { SeasonTwentyEpisodeTimestamp } from "./types";

export type InvestigationQuestion = {
  askId: string;
  category: QuestionCategory;
  prompt: string;
  reward: string;
  askedAt: EpisodeTimestamp;
  status: "waiting" | "answered" | "vetoed" | "randomized";
  response: string | null;
  photoPath: string | null;
};

type CardPlay = { detail: string; playedAt: EpisodeTimestamp };

type CompletedRun = {
  hider: HideAndSeekPlayerId;
  hidingSeconds: number;
  /** Null until the Episode adds up the Hider's time bonuses. */
  bonusSeconds: number | null;
  totalSeconds: number;
  caughtAt: EpisodeTimestamp;
};

export type SeasonTwentyState = {
  run: Run;
  status: "hiding" | "seeking" | "resting" | "found";
  /** Set once the Seekers reach the Hider's station, for the rest of the Run. */
  endgame: boolean;
  questions: readonly InvestigationQuestion[];
  cardPlays: readonly CardPlay[];
  leaderboard: readonly CompletedRun[];
};

const boundaries = events.flatMap(({ timestamp, photoFrame }) =>
  photoFrame ? [timestamp, photoFrame] : [timestamp],
);

/** Matches the episode's board, which records each reading as an inclusive bound. */
function describeWeather({
  comparison,
  metric,
  referenceLocation,
  unit,
  value,
}: NonNullable<(typeof events)[number]["weather"]>) {
  const [label, operator] = comparison === "higher" ? ["Higher", "≥"] : ["Lower", "≤"];
  const reading = unit === "mph" ? `${value} ${unit}` : `${value}${unit}`;
  return `${label}. The Hider’s ${metric} is ${operator} ${reading}, compared with ${referenceLocation}.`;
}

function deriveSeasonTwentyState(current: SeasonTwentyEpisodeTimestamp): SeasonTwentyState {
  const isVisible = (timestamp: EpisodeTimestamp) =>
    compareTimestamps(seasonTwenty, timestamp, current) <= 0;

  let run = getRun(events[0]!.runId);
  let status: SeasonTwentyState["status"] = "hiding";
  let endgame = false;
  let questions = new Map<string, InvestigationQuestion>();
  let cardPlays: CardPlay[] = [];
  const completedRuns = new Map<string, CompletedRun>();

  for (const event of events) {
    if (!isVisible(event.timestamp)) break;

    if (event.runId !== run.id) {
      run = getRun(event.runId);
      status = "hiding";
      endgame = false;
      questions = new Map();
      cardPlays = [];
    }
    if (event.seekersAt !== undefined && event.seekersAt === run.hidingStation) endgame = true;

    switch (event.kind) {
      case "resume":
        status = "seeking";
        break;
      case "rest":
        status = "resting";
        break;
      case "ask": {
        const askId = required(event.askId, "askId");
        const { category, prompt, reward } = getQuestion(
          event.timestamp.episode,
          required(event.questionId, "questionId"),
        );
        questions.set(askId, {
          askId,
          category,
          prompt,
          reward,
          askedAt: event.timestamp,
          status: "waiting",
          response: null,
          photoPath: null,
        });
        break;
      }
      case "answer":
      case "veto": {
        const question = required(
          questions.get(required(event.askId, "askId")),
          `ask "${event.askId}"`,
        );
        question.status = event.kind === "veto"
          ? "vetoed"
          : event.replacedByAskId ? "randomized" : "answered";
        question.response = event.weather
          ? describeWeather(event.weather)
          : event.detail;
        if (event.photoPath && isVisible(event.photoFrame ?? event.timestamp)) {
          question.photoPath = event.photoPath;
        }
        break;
      }
      case "card":
        if (event.action === "play" || event.action === "duplicate") {
          cardPlays.push({ detail: event.detail, playedAt: event.timestamp });
        }
        break;
      case "caught": {
        const hidingSeconds = required(run.durationSeconds, "durationSeconds");
        status = "found";
        completedRuns.set(run.id, {
          hider: run.hider,
          hidingSeconds,
          bonusSeconds: null,
          totalSeconds: hidingSeconds,
          caughtAt: event.timestamp,
        });
        break;
      }
      case "score": {
        // Scores are also recapped mid-run, before this Run has a result.
        const completed = completedRuns.get(run.id);
        if (!completed) break;
        completed.bonusSeconds = required(run.bonusSeconds, "bonusSeconds");
        completed.totalSeconds = completed.hidingSeconds + completed.bonusSeconds;
        break;
      }
    }
  }

  return {
    run,
    status,
    endgame,
    questions: [...questions.values()],
    cardPlays,
    leaderboard: [...completedRuns.values()].toSorted(
      (left, right) => right.totalSeconds - left.totalSeconds,
    ),
  };
}

export const getSeasonTwentyState = createTimestampProjection({
  season: seasonTwenty,
  boundaries,
  project: deriveSeasonTwentyState,
});
