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
import { hiderCards } from "./hider-hand";
import type { SeasonTwentyEpisodeTimestamp } from "./types";
import { WEATHER_AREAS, type WeatherArea } from "./weather-areas";

export type InvestigationQuestion = {
  askId: string;
  category: QuestionCategory;
  prompt: string;
  reward: string;
  askedAt: EpisodeTimestamp;
  status: "waiting" | "answered" | "vetoed" | "randomized";
  response: string | null;
  photoPath: string | null;
  photoAlt: string | null;
};

type CardPlay = { name: string; usage?: string; playedAt: EpisodeTimestamp };

const questionLabels: Partial<Record<string, string>> = {
  mountain: "Tallest mountain",
  "radar-25": "25-mile radar",
  airport: "Nearest commercial airport",
  "three-buildings": "Three buildings",
  province: "Province",
  "radar-quarter": "¼-mile radar",
  coastline: "Coastline",
};

function cardName(id: string) {
  return required(hiderCards[id as keyof typeof hiderCards], `Hider card ${id}`);
}

type CompletedRun = {
  hider: HideAndSeekPlayerId;
  /** Excludes the Hider's time bonuses until the Episode adds them up. */
  totalSeconds: number;
  caughtAt: EpisodeTimestamp;
};

export type SeasonTwentyState = {
  run: Run;
  status: "hiding" | "seeking" | "resting" | "found";
  /** Set once the Seekers reach the Hider's station, for the rest of the Run. */
  endgame: boolean;
  questions: readonly InvestigationQuestion[];
  weatherAreas: readonly WeatherArea[];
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
  let weatherAreas: WeatherArea[] = [];
  let cardPlays: CardPlay[] = [];
  let pendingDiscard: { play: CardPlay; cards: string[]; cost: number } | undefined;
  const completedRuns = new Map<string, CompletedRun>();

  for (const event of events) {
    if (!isVisible(event.timestamp)) break;

    if (event.runId !== run.id) {
      run = getRun(event.runId);
      status = "hiding";
      endgame = false;
      questions = new Map();
      weatherAreas = [];
      cardPlays = [];
      pendingDiscard = undefined;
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
          photoAlt: null,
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
        const area = WEATHER_AREAS[question.askId];
        if (area && event.weather && question.status === "answered") weatherAreas.push(area);
        if (event.kind === "veto") {
          question.response = "Veto";
        } else if (question.status === "randomized") {
          question.response = "Randomized";
        } else if (event.photoPath) {
          question.response = "Photo received";
          if (isVisible(event.photoFrame ?? event.timestamp)) {
            question.photoPath = event.photoPath;
            question.photoAlt = event.detail;
          }
        } else {
          question.response = event.weather ? describeWeather(event.weather) : event.detail;
        }
        break;
      }
      case "card":
        // Discard costs can be revealed together with the play or one card at a time.
        if (pendingDiscard && event.action === "discard" && !event.askId) {
          const { play, cards, cost } = pendingDiscard;
          cards.push(cardName(required(event.cardId, "cardId")));
          play.usage = `Discarded ${cards.join(" · ")}`;
          if (cards.length === cost) pendingDiscard = undefined;
          break;
        }
        pendingDiscard = undefined;
        if (event.action === "play" || event.action === "duplicate") {
          const id = required(event.cardId, "cardId");
          const play: CardPlay = { name: cardName(id), playedAt: event.timestamp };
          if (event.action === "duplicate") {
            play.usage = `→ ${cardName(required(event.adds?.[0], "copied card"))}`;
          } else if (event.questionId) {
            play.usage = questionLabels[event.questionId];
          } else if (id === "discard-1-draw-2" || id === "discard-2-draw-3") {
            if (event.removes?.length) {
              const cards = event.removes.map(cardName);
              play.usage = cards.length === 2 && cards[0] === cards[1]
                ? `Discarded 2 × ${cards[0]}`
                : `Discarded ${cards.join(" · ")}`;
            } else {
              pendingDiscard = { play, cards: [], cost: id === "discard-1-draw-2" ? 1 : 2 };
            }
          }
          cardPlays.push(play);
        }
        break;
      case "caught": {
        status = "found";
        completedRuns.set(run.id, {
          hider: run.hider,
          totalSeconds: required(run.durationSeconds, "durationSeconds"),
          caughtAt: event.timestamp,
        });
        break;
      }
      case "score": {
        // Scores are also recapped mid-run, before this Run has a result.
        const completed = completedRuns.get(run.id);
        if (!completed) break;
        completed.totalSeconds = required(run.durationSeconds, "durationSeconds")
          + required(run.bonusSeconds, "bonusSeconds");
        break;
      }
    }
  }

  return {
    run,
    status,
    endgame,
    questions: [...questions.values()],
    weatherAreas,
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
