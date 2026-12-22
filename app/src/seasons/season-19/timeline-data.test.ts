import { describe, expect, it } from "vitest";
import { seasonNineteen } from "@/data/season-19";
import { isReleasedEpisode } from "@/data/season-types";
import { compareTimestamps } from "@/lib/timestamps";
import { resolveTeamHands } from "./team-hands";
import { resolveActiveChallenges } from "./active-challenges";
import { resolveChallengesBoard } from "./challenges-board";
import { resolvePrefectureUnlocks } from "./game-board";
import {
  seasonNineteenChallengeEvents,
  seasonNineteenChallenges,
  seasonNineteenHandEvents,
  seasonNineteenPlaces,
  seasonNineteenPrefectureUnlocks,
  seasonNineteenRewardCards,
  seasonNineteenTimelineBoundaries,
  seasonNineteenTeamLocations,
  type SeasonNineteenEpisodeSlug,
  type SeasonNineteenPlaceId,
  type SeasonNineteenPrefectureUnlock,
  type SeasonNineteenTeamId,
  type SeasonNineteenTimestamp,
} from "./timeline-data";

const season = {
  episodes: seasonNineteen.episodes.filter(isReleasedEpisode),
};
const teams = ["sam-ben", "adam-tom"] as const satisfies readonly SeasonNineteenTeamId[];
const sorted = (ids: Iterable<string>) => [...ids].sort();
const isAtOrBefore = (event: SeasonNineteenTimestamp, timestamp: SeasonNineteenTimestamp) =>
  compareTimestamps(season, event, timestamp) <= 0;

type ObservedEdge = {
  /** Where the team is, or the destination of the leg it is riding. */
  locations: Record<SeasonNineteenTeamId, SeasonNineteenPlaceId>;
  board: readonly string[];
  hands: Record<SeasonNineteenTeamId, readonly string[]>;
};

/**
 * On-screen hand, board, and map states recorded independently of the event
 * streams at each edge of Episodes 5 through the finale, with the last second
 * of gameplay before post-game promotion.
 */
const observedEpisodeEdges: readonly {
  episode: SeasonNineteenEpisodeSlug;
  gameplayEndsAt: number;
  opening: ObservedEdge;
  closing: ObservedEdge;
}[] = [
  {
    episode: "episode-5",
    gameplayEndsAt: 3105,
    opening: {
      locations: { "sam-ben": "kyoto-station", "adam-tom": "kyoto-station" },
      board: [
        "catch-a-fish",
        "mind-meld-tokubetsu-meisho",
        "find-a-sika-deer",
        "bamboozle-in-bamboo",
        "taste-test-strawberries",
      ],
      hands: {
        "sam-ben": [
          "curse-reverse",
          "unlock-any-prefecture",
          "shinkansen-landlocked-prefecture",
          "shinkansen-opponent-prefecture",
          "unlock-any-prefecture-2",
        ],
        "adam-tom": [
          "shinkansen-45-minutes",
          "curse-reverse",
          "shinkansen-60-minutes",
          "reshuffle-challenges",
          "shinkansen-45-minutes-2",
        ],
      },
    },
    closing: {
      locations: { "sam-ben": "shin-yokohama-station", "adam-tom": "kanazawa-station" },
      board: [
        "have-an-amazing-time-at-a-baseball-game",
        "mind-meld-tokubetsu-meisho",
        "find-a-clam",
        "evaluate-a-unesco-world-heritage-site",
        "evoke-cinema-at-a-ghibli-site",
      ],
      hands: {
        "sam-ben": [
          "curse-reverse",
          "unlock-any-prefecture",
          "unlock-landlocked-prefecture",
          "unlock-kanto-prefecture",
        ],
        "adam-tom": [
          "curse-reverse",
          "shinkansen-60-minutes",
          "shinkansen-45-minutes-2",
          "shinkansen-60-minutes-2",
        ],
      },
    },
  },
  {
    episode: "episode-6",
    gameplayEndsAt: 4099,
    opening: {
      locations: { "sam-ben": "shin-yokohama-station", "adam-tom": "kanazawa-station" },
      board: [
        "have-an-amazing-time-at-a-baseball-game",
        "mind-meld-tokubetsu-meisho",
        "find-a-clam",
        "evaluate-a-unesco-world-heritage-site",
        "evoke-cinema-at-a-ghibli-site",
      ],
      hands: {
        "sam-ben": [
          "curse-reverse",
          "unlock-any-prefecture",
          "unlock-landlocked-prefecture",
          "unlock-kanto-prefecture",
        ],
        "adam-tom": [
          "curse-reverse",
          "shinkansen-60-minutes",
          "shinkansen-45-minutes-2",
          "shinkansen-60-minutes-2",
        ],
      },
    },
    closing: {
      locations: { "sam-ben": "tagawa-riverbank", "adam-tom": "ichiburi-station" },
      board: [
        "stand-where-tom-stood",
        "go-to-an-abandoned-station",
        "recreate-a-scene-at-a-hide-and-seek-hiding-spot",
        "see-the-sunset-at-one-of-the-100-most-beautiful-sunset-spots",
      ],
      hands: {
        "sam-ben": [
          "shinkansen-60-minutes-2",
          "shinkansen-from-a-prefecture-that-ends-in-i",
        ],
        "adam-tom": ["shinkansen-60-minutes", "unlock-opponent-prefecture"],
      },
    },
  },
  {
    episode: "episode-7",
    gameplayEndsAt: 4049,
    opening: {
      locations: { "sam-ben": "tagawa-riverbank", "adam-tom": "ichiburi-station" },
      board: [
        "stand-where-tom-stood",
        "go-to-an-abandoned-station",
        "recreate-a-scene-at-a-hide-and-seek-hiding-spot",
        "see-the-sunset-at-one-of-the-100-most-beautiful-sunset-spots",
      ],
      hands: {
        "sam-ben": [
          "shinkansen-60-minutes-2",
          "shinkansen-from-a-prefecture-that-ends-in-i",
        ],
        "adam-tom": ["shinkansen-60-minutes", "unlock-opponent-prefecture"],
      },
    },
    closing: {
      locations: { "sam-ben": "hachinohe-station", "adam-tom": "kisakata-coast" },
      board: [
        "stand-where-tom-stood",
        "recreate-a-scene-at-a-hide-and-seek-hiding-spot",
        "find-someone-else-filming",
        "see-three-viewers-at-the-three-views",
      ],
      hands: {
        "sam-ben": [
          "shinkansen-from-a-prefecture-that-ends-in-i",
          "curse-of-the-forgetful",
        ],
        "adam-tom": [
          "shinkansen-60-minutes",
          "shinkansen-60-minutes-2",
          "unlock-opponent-prefecture",
          "unlock-opponent-prefecture-2",
          "dam-card",
        ],
      },
    },
  },
  {
    episode: "finale",
    gameplayEndsAt: 3051,
    opening: {
      locations: { "sam-ben": "hachinohe-station", "adam-tom": "kisakata-coast" },
      board: [
        "stand-where-tom-stood",
        "recreate-a-scene-at-a-hide-and-seek-hiding-spot",
        "find-someone-else-filming",
        "see-three-viewers-at-the-three-views",
      ],
      hands: {
        "sam-ben": [
          "shinkansen-from-a-prefecture-that-ends-in-i",
          "curse-of-the-forgetful",
        ],
        "adam-tom": [
          "shinkansen-60-minutes",
          "shinkansen-60-minutes-2",
          "unlock-opponent-prefecture",
          "unlock-opponent-prefecture-2",
          "dam-card",
        ],
      },
    },
    closing: {
      locations: { "sam-ben": "wakkanai-station", "adam-tom": "wakkanai-station" },
      board: [
        "see-three-viewers-at-the-three-views",
        "get-on-island-time",
        "go-to-a-dentoteki-kenzobutsu-gun",
        "complete-the-japan-food-hunt",
      ],
      hands: {
        "sam-ben": [],
        "adam-tom": [
          "unlock-opponent-prefecture",
          "shinkansen-60-minutes-2",
          "dam-card",
        ],
      },
    },
  },
];

/** Replays every stream up to and including `timestamp`. */
function replay(timestamp: SeasonNineteenTimestamp) {
  const board = new Set<string>();
  const openAttempts = new Set<string>();
  for (const event of seasonNineteenChallengeEvents) {
    if (!isAtOrBefore(event, timestamp)) break;
    if (event.kind === "revealed") board.add(event.challenge);
    if (event.kind === "removed" || event.kind === "completed") board.delete(event.challenge);
    if (event.kind === "attempt-started") openAttempts.add(event.attempt);
    if (event.kind === "attempt-ended") openAttempts.delete(event.attempt);
  }

  const hands = resolveTeamHands(timestamp);

  const unlocks = { "sam-ben": new Set<string>(), "adam-tom": new Set<string>() };
  for (const unlock of seasonNineteenPrefectureUnlocks) {
    if (!isAtOrBefore(unlock, timestamp)) break;
    unlocks[unlock.team].add(unlock.prefecture);
  }

  const locations = {} as Record<SeasonNineteenTeamId, SeasonNineteenPlaceId>;
  for (const team of teams) {
    const visible = seasonNineteenTeamLocations[team].findLast((event) =>
      isAtOrBefore(event, timestamp),
    );
    if (visible) locations[team] = visible.kind === "in-transit" ? visible.to : visible.place;
  }

  return { board, openAttempts, hands, unlocks, locations };
}

const episodeEnd = (episode: SeasonNineteenEpisodeSlug): SeasonNineteenTimestamp => ({
  episode,
  at: Number.MAX_SAFE_INTEGER,
});

describe("Season 19 timeline data", () => {
  it("places every location inside Japan with a unique, matching ID", () => {
    for (const [id, place] of Object.entries(seasonNineteenPlaces)) {
      expect(place.id).toBe(id);
      const [longitude, latitude] = place.coordinate;
      expect(longitude > 122 && longitude < 154, id).toBe(true);
      expect(latitude > 24 && latitude < 46, id).toBe(true);
      expect(place.prefecture.trim(), id).not.toBe("");
    }
    for (const [id, challenge] of Object.entries(seasonNineteenChallenges)) {
      expect(challenge.id).toBe(id);
      expect(challenge.description.trim(), id).not.toBe("");
      // Eat One of Your Cards is shown with a zero-card reward.
      expect(challenge.cardPulls, id).toBeGreaterThanOrEqual(0);
    }
    for (const [id, card] of Object.entries(seasonNineteenRewardCards)) {
      expect(card.id).toBe(id);
      expect(card.title.trim(), id).not.toBe("");
    }
  });

  it("keeps each team location route continuous and chronological", () => {
    for (const events of Object.values(seasonNineteenTeamLocations)) {
      for (const [index, event] of events.entries()) {
        if (index === 0) {
          expect(event.kind).toBe("stationary");
          continue;
        }

        const previous = events[index - 1]!;
        expect(compareTimestamps(season, event, previous)).toBeGreaterThan(0);
        if (previous.kind === "stationary" && event.kind === "stationary") {
          if (previous.place === event.place) {
            expect("label" in previous ? previous.label : undefined).not.toBe(
              "label" in event ? event.label : undefined,
            );
          } else {
            expect([previous.place, event.place]).toEqual(["sengan-en", "sengan-en-station"]);
          }
          continue;
        }
        expect(event.kind).not.toBe(previous.kind);

        if (event.kind === "in-transit" && previous.kind === "stationary") {
          expect(event.from).toBe(previous.place);
        }

        if (event.kind === "stationary" && previous.kind === "in-transit") {
          // A transfer can have its own stationary event (Hakata) or stay within the trip.
          const stops = "onward" in previous ? [previous.to, previous.onward.to] : [previous.to];
          expect(stops).toContain(event.place);
          if ("prefectureEntries" in previous) {
            let last: SeasonNineteenTimestamp = previous;
            for (const entry of previous.prefectureEntries) {
              expect(compareTimestamps(season, entry, last)).toBeGreaterThan(0);
              expect(compareTimestamps(season, entry, event)).toBeLessThan(0);
              last = entry;
            }
          }
        }
      }
    }
  });

  it("keeps every event stream chronological and within each episode's gameplay", () => {
    const gameplayEnds = new Map(
      observedEpisodeEdges.map((edge) => [edge.episode, edge.gameplayEndsAt]),
    );
    for (const events of [
      seasonNineteenChallengeEvents,
      seasonNineteenPrefectureUnlocks,
      seasonNineteenHandEvents,
      ...Object.values(seasonNineteenTeamLocations),
    ]) {
      for (const [index, event] of events.entries()) {
        expect(Number.isInteger(event.at * 10), JSON.stringify(event)).toBe(true);
        expect(event.at).toBeGreaterThanOrEqual(0);
        const gameplayEnd = gameplayEnds.get(event.episode);
        if (gameplayEnd !== undefined) expect(event.at).toBeLessThanOrEqual(gameplayEnd);
        if (index > 0) {
          expect(
            compareTimestamps(season, events[index - 1]!, event),
          ).toBeLessThanOrEqual(0);
        }
      }
    }
  });

  it("derives each boundary set from its authoritative stream", () => {
    const timestamps = (events: readonly SeasonNineteenTimestamp[]) =>
      events.map(({ episode, at }) => ({ episode, at }));

    expect(seasonNineteenTimelineBoundaries).toEqual({
      teamLocations: Object.values(seasonNineteenTeamLocations).flatMap((events) =>
        timestamps(events.flatMap((event): SeasonNineteenTimestamp[] =>
          "prefectureEntries" in event ? [event, ...event.prefectureEntries] : [event],
        )),
      ),
      challengeBoard: timestamps(seasonNineteenChallengeEvents),
      prefectureUnlocks: timestamps(seasonNineteenPrefectureUnlocks),
      teamHands: timestamps(seasonNineteenHandEvents),
    });
    for (const episode of season.episodes) {
      expect(
        seasonNineteenTimelineBoundaries.teamLocations.some(
          (boundary) => boundary.episode === episode.slug,
        ),
        episode.slug,
      ).toBe(true);
    }
  });

  it("pairs every ended challenge attempt with one earlier start", () => {
    const starts = new Map(
      seasonNineteenChallengeEvents
        .filter((event) => event.kind === "attempt-started")
        .map((event) => [event.attempt, event]),
    );
    const ends = seasonNineteenChallengeEvents.filter(
      (event) => event.kind === "attempt-ended",
    );

    expect(new Set(ends.map((event) => event.attempt)).size).toBe(ends.length);
    expect(ends).toHaveLength(starts.size);
    for (const end of ends) {
      const start = starts.get(end.attempt);
      expect(start).toBeDefined();
      expect(start?.team).toBe(end.team);
      expect(start?.challenge).toBe(end.challenge);
      expect(compareTimestamps(season, start!, end)).toBeLessThan(0);
    }
  });

  it("synchronizes every successful attempt and unlock to its completion graphic", () => {
    const completedAttempts = seasonNineteenChallengeEvents.filter(
      (event) => event.kind === "attempt-ended" && event.outcome === "completed",
    );
    const completions = seasonNineteenChallengeEvents.filter(
      (event) => event.kind === "completed",
    );

    expect(completedAttempts).toHaveLength(33);
    expect(completions).toHaveLength(33);
    expect(seasonNineteenPrefectureUnlocks).toHaveLength(41);

    for (const attempt of completedAttempts) {
      const completion = completions.find(
        (event) =>
          event.team === attempt.team && event.challenge === attempt.challenge,
      );

      expect(completion).toBeDefined();
      expect(
        compareTimestamps(season, completion!, attempt),
      ).toBe(0);
      expect(seasonNineteenPrefectureUnlocks).toContainEqual(
        expect.objectContaining({
          episode: completion?.episode,
          at: completion?.at,
          team: completion?.team,
          challenge: completion?.challenge,
        }),
      );
    }
  });

  it("keeps Get Recognized on the board without giving away the team", () => {
    const time = { episode: "episode-2", at: 3875 } as const;
    expect(resolveChallengesBoard(time).map((card) => card.id)).toContain("get-recognized");
    expect(resolveActiveChallenges(time)).toEqual([]);
    expect(resolveActiveChallenges({ ...time, at: 3941 }).map((attempt) => attempt.challenge.id))
      .toEqual(["taste-rice-at-rice-field"]);
    expect(resolveActiveChallenges(time)).toEqual([]);
  });

  it("ends the rice attempt when Ehime unlocks but keeps the challenge available", () => {
    for (const at of [3992.8, 3992.9, 3996, 3992.8]) {
      const time = { episode: "episode-2", at } as const;
      const unlocked = resolvePrefectureUnlocks(time).byTeam["adam-tom"].has("Ehime");
      expect(unlocked).toBe(at >= 3992.9);
      expect(resolveActiveChallenges(time).map((attempt) => attempt.id)).toEqual(
        unlocked ? [] : ["adam-tom-rice-1"],
      );
      expect(resolveChallengesBoard(time).map((card) => card.id)).toContain("taste-rice-at-rice-field");
    }
  });

  it("synchronizes visible attempts, the board and unlocks on completion and rewind", () => {
    for (const event of seasonNineteenChallengeEvents) {
      if (event.kind !== "completed") continue;
      const before = { episode: event.episode, at: event.at - 0.01 };
      const unlocks = seasonNineteenPrefectureUnlocks.filter(
        (unlock) => "challenge" in unlock && unlock.challenge === event.challenge,
      );
      for (const time of [before, event, before]) {
        const pending = time === before;
        expect(
          resolveActiveChallenges(time).some(
            (attempt) => attempt.team === event.team && attempt.challenge.id === event.challenge,
          ),
          event.challenge,
        ).toBe(pending && event.challenge !== "get-recognized");
        expect(
          resolveChallengesBoard(time).some((challenge) => challenge.id === event.challenge),
          event.challenge,
        ).toBe(pending);
        for (const unlock of unlocks) {
          expect(
            resolvePrefectureUnlocks(time).byTeam[unlock.team].has(unlock.prefecture),
            event.challenge,
          ).toBe(!pending);
        }
      }
    }
  });

  it("links every prefecture unlock to its completion or a card the team played", () => {
    const unlocks: readonly SeasonNineteenPrefectureUnlock[] = seasonNineteenPrefectureUnlocks;
    for (const unlock of unlocks) {
      const label = `${unlock.episode} at ${unlock.at}: ${unlock.prefecture}`;
      if (unlock.card) {
        expect(
          seasonNineteenHandEvents.some(
            (event) =>
              event.kind === "used" &&
              event.card === unlock.card &&
              event.team === unlock.team &&
              isAtOrBefore(event, unlock),
          ),
          label,
        ).toBe(true);
      }
      if (unlock.challenge) {
        expect(seasonNineteenChallengeEvents, label).toContainEqual(
          expect.objectContaining({
            episode: unlock.episode,
            at: unlock.at,
            kind: "completed",
            challenge: unlock.challenge,
            // Magic Mirror copies the opponent's completion.
            ...(unlock.card ? {} : { team: unlock.team }),
          }),
        );
      }
    }
  });

  it("only uses or discards cards that the same team holds", () => {
    const hands = { "sam-ben": new Set<string>(), "adam-tom": new Set<string>() };

    for (const [index, event] of seasonNineteenHandEvents.entries()) {
      const hand = hands[event.team];
      const label = `${event.episode} at ${event.at}: ${event.kind} ${event.card}`;
      if (event.kind === "kept") {
        expect(hand.has(event.card), label).toBe(false);
        hand.add(event.card);
      } else {
        expect(hand.delete(event.card), label).toBe(true);
      }
      // A reward played immediately may enter and leave in the same revision.
      const next = seasonNineteenHandEvents[index + 1];
      if (next?.episode !== event.episode || next.at !== event.at) {
        expect(hand.size, label).toBeLessThanOrEqual(5);
      }
    }
  });

  it("only attempts available challenges and can reveal a removed challenge again", () => {
    const board = new Set<string>();
    const attempts = new Set<string>();
    const seenAttempts = new Set<string>();

    for (const event of seasonNineteenChallengeEvents) {
      switch (event.kind) {
        case "revealed":
          expect(board.has(event.challenge)).toBe(false);
          board.add(event.challenge);
          break;
        case "removed":
        case "completed":
          expect(board.delete(event.challenge)).toBe(true);
          break;
        case "attempt-started":
          expect(board.has(event.challenge)).toBe(true);
          expect(seenAttempts.has(event.attempt)).toBe(false);
          seenAttempts.add(event.attempt);
          attempts.add(event.attempt);
          break;
        case "attempt-ended":
          expect(attempts.delete(event.attempt)).toBe(true);
          break;
      }
      expect(board.size).toBeLessThanOrEqual(5);
    }

    expect(attempts.size).toBe(0);
  });

  it("matches the observed board, hands, and locations at every episode edge", () => {
    for (const { episode, opening, closing } of observedEpisodeEdges) {
      for (const [edge, timestamp] of [
        [opening, { episode, at: 0 }],
        [closing, episodeEnd(episode)],
      ] as const) {
        const state = replay(timestamp);
        const label = `${episode} ${edge === opening ? "opening" : "closing"}`;
        expect(sorted(state.board), label).toEqual(sorted(edge.board));
        expect(state.openAttempts.size, label).toBe(0);
        for (const team of teams) {
          expect(sorted(state.hands[team]), `${label} ${team}`).toEqual(
            sorted(edge.hands[team]),
          );
          expect(state.locations[team], `${label} ${team}`).toBe(
            edge.locations[team],
          );
        }
      }
    }
  });

  it("ends with Sam & Ben reaching Wakkanai first with Hokkaido unlocked", () => {
    const arrivals = teams.map((team) => seasonNineteenTeamLocations[team].at(-1));
    expect(arrivals).toEqual([
      { episode: "finale", at: 2800, kind: "stationary", place: "wakkanai-station" },
      { episode: "finale", at: 2855, kind: "stationary", place: "wakkanai-station" },
    ]);

    const { unlocks } = replay(episodeEnd("finale"));
    expect(unlocks["sam-ben"].has("Hokkaido")).toBe(true);
    expect(unlocks["adam-tom"].has("Hokkaido")).toBe(true);
    expect([unlocks["sam-ben"].size, unlocks["adam-tom"].size]).toEqual([23, 18]);
  });

  it("carries the Episode 1 riddle attempt forward and does not duplicate the recap", () => {
    expect(seasonNineteenChallengeEvents).toContainEqual({
      episode: "episode-1",
      at: 4772.6,
      kind: "attempt-ended",
      attempt: "adam-tom-scavenger-3",
      team: "adam-tom",
      challenge: "japan-scavenger-hunt",
      outcome: "completed",
    });
    expect(seasonNineteenPrefectureUnlocks).toContainEqual({
      episode: "episode-1",
      at: 4772.6,
      team: "adam-tom",
      prefecture: "Miyazaki",
      challenge: "japan-scavenger-hunt",
    });
    expect(
      seasonNineteenChallengeEvents.filter(
        (event) =>
          event.kind === "attempt-started" &&
          event.attempt === "sam-ben-riddle-1",
      ),
    ).toHaveLength(1);
    expect(
      seasonNineteenChallengeEvents.filter(
        (event) =>
          event.episode === "episode-2" &&
          event.challenge === "japan-scavenger-hunt",
      ),
    ).toEqual([]);
  });

  it("records the five Episode 2 unlocks at completion graphics, before later card selections", () => {
    expect(
      seasonNineteenPrefectureUnlocks.filter(
        (event) => event.episode === "episode-2",
      ),
    ).toEqual([
      {
        episode: "episode-2",
        at: 534.5,
        team: "sam-ben",
        prefecture: "Fukuoka",
        challenge: "answer-riddle-under-bridge",
      },
      {
        episode: "episode-2",
        at: 1054.4,
        team: "adam-tom",
        prefecture: "Oita",
        challenge: "leave-prefecture-by-boat",
      },
      {
        episode: "episode-2",
        at: 2462,
        team: "sam-ben",
        prefecture: "Yamaguchi",
        challenge: "flip-remarkable-water",
      },
      {
        episode: "episode-2",
        at: 3197.5,
        team: "sam-ben",
        prefecture: "Hiroshima",
        challenge: "catvenger-hunt-part-deux",
      },
      {
        episode: "episode-2",
        at: 3992.9,
        team: "adam-tom",
        prefecture: "Ehime",
        challenge: "get-recognized",
      },
    ]);
    const episodeTwoHandEvents = seasonNineteenHandEvents.filter(
      (event) => event.episode === "episode-2",
    );
    expect(episodeTwoHandEvents).toHaveLength(5);
    expect(episodeTwoHandEvents.every((event) => event.kind === "kept")).toBe(true);
    expect(episodeTwoHandEvents.every((event) => event.at < 3993)).toBe(true);
  });

  it("records Episode 3's completion graphics, direct unlock, and mirrored unlock separately", () => {
    expect(seasonNineteenPrefectureUnlocks.filter(
      (event) => event.episode === "episode-3",
    )).toEqual([
      { episode: "episode-3", at: 960.3, team: "sam-ben", prefecture: "Okayama", challenge: "hide-at-japan-landscape" },
      { episode: "episode-3", at: 1259, team: "adam-tom", prefecture: "Kagawa", card: "unlock-any-prefecture" },
      { episode: "episode-3", at: 1956.6, team: "adam-tom", prefecture: "Okayama", challenge: "find-secret-spot-great-garden" },
      { episode: "episode-3", at: 2628.7, team: "sam-ben", prefecture: "Hyogo", challenge: "spot-partner-from-ropeway" },
      { episode: "episode-3", at: 2628.7, team: "adam-tom", prefecture: "Hyogo", challenge: "spot-partner-from-ropeway", card: "curse-magic-mirror" },
    ]);
    // Magic Mirror grants the result, not a second attempt or board removal.
    expect(seasonNineteenChallengeEvents.filter(
      (event) => event.episode === "episode-3" && event.kind === "completed",
    )).toHaveLength(3);
    for (const unlock of seasonNineteenPrefectureUnlocks) {
      if (!("card" in unlock)) continue;
      expect(seasonNineteenHandEvents.some(
        (event) => event.kind === "used" && event.team === unlock.team &&
          event.card === unlock.card && compareTimestamps(season, event, unlock) <= 0,
      )).toBe(true);
    }
  });

  it("keeps three selections from the tripled Episode 2 reward without duplicating its completion", () => {
    expect(seasonNineteenHandEvents.filter(
      (event) => event.episode === "episode-3" && event.at < 264,
    )).toEqual([
      { episode: "episode-3", at: 146.5, kind: "used", team: "adam-tom", card: "triple-reward-prefecture-ending-e" },
      { episode: "episode-3", at: 170.9, kind: "kept", team: "adam-tom", card: "shinkansen-opponent-prefecture" },
      { episode: "episode-3", at: 213.3, kind: "kept", team: "adam-tom", card: "curse-reverse" },
      { episode: "episode-3", at: 237.9, kind: "kept", team: "adam-tom", card: "shinkansen-60-minutes" },
    ]);
    expect(seasonNineteenChallengeEvents.filter(
      (event) => event.episode === "episode-3" && event.challenge === "get-recognized",
    )).toEqual([]);
    expect(seasonNineteenHandEvents.filter(
      (event) => event.episode === "episode-3" && event.kind === "kept",
    )).toHaveLength(7);
  });

  it("retains the Episode 2 hands when seeking backward from Episode 3", () => {
    function handAt(team: SeasonNineteenTeamId, at: number) {
      return resolveTeamHands({ episode: "episode-3", at })[team];
    }
    expect(handAt("adam-tom", 3604)).toEqual([
      "shinkansen-45-minutes", "curse-reverse", "shinkansen-60-minutes", "reshuffle-challenges",
    ]);
    expect(handAt("adam-tom", 0)).toEqual([
      "triple-reward-prefecture-ending-e", "shinkansen-45-minutes", "unlock-any-prefecture",
    ]);
    expect(handAt("sam-ben", 0)).toEqual([
      "curse-golden-carriage", "curse-forbidden-quest", "curse-reverse", "unlock-any-prefecture",
    ]);
    expect(handAt("adam-tom", 1258)).toContain("unlock-any-prefecture");
    expect(handAt("adam-tom", 1259)).not.toContain("unlock-any-prefecture");
    expect(handAt("sam-ben", 1507)).toContain("shinkansen-60-minutes");
    expect(handAt("sam-ben", 1507.5)).not.toContain("shinkansen-60-minutes");
  });

  it("ends Episode 3 on the failed house attempt without awarding Osaka", () => {
    expect(seasonNineteenChallengeEvents.filter(
      (event) => event.challenge === "build-house-of-cards" && event.kind === "attempt-ended",
    )[0]).toEqual({
      episode: "episode-3", at: 3582, kind: "attempt-ended", challenge: "build-house-of-cards",
      attempt: "adam-tom-house-of-cards-1", team: "adam-tom", outcome: "failed",
    });
    const state = replay(episodeEnd("episode-3"));
    expect(state.unlocks["sam-ben"].has("Osaka")).toBe(false);
    expect(state.unlocks["adam-tom"].has("Osaka")).toBe(false);
    expect([...state.openAttempts]).toEqual(["sam-ben-house-of-cards-1"]);
    expect([...state.board]).toEqual([
      "catch-a-fish",
      "taste-rice-at-rice-field",
      "taste-test-strawberries",
      "build-house-of-cards",
      "record-iconic-sound",
    ]);
    expect(state.locations).toEqual({
      "sam-ben": "japanese-farmhouses-museum-house",
      "adam-tom": "japanese-farmhouses-museum-house",
    });
    expect([...state.hands["sam-ben"]]).toEqual([
      "curse-golden-carriage",
      "curse-forbidden-quest",
      "curse-reverse",
      "unlock-any-prefecture",
      "shinkansen-landlocked-prefecture",
    ]);
    expect([...state.hands["adam-tom"]]).toEqual([
      "shinkansen-45-minutes",
      "curse-reverse",
      "shinkansen-60-minutes",
      "reshuffle-challenges",
    ]);
  });

  it("resolves Episode 4's carried house attempt and both Osaka unlocks", () => {
    expect(
      seasonNineteenChallengeEvents.filter(
        (event) => event.episode === "episode-4" && event.challenge === "build-house-of-cards",
      ),
    ).toEqual([
      { episode: "episode-4", at: 302, kind: "attempt-ended", challenge: "build-house-of-cards", attempt: "sam-ben-house-of-cards-1", team: "sam-ben", outcome: "failed" },
      { episode: "episode-4", at: 574, kind: "attempt-started", challenge: "build-house-of-cards", attempt: "adam-tom-house-of-cards-2", team: "adam-tom" },
      { episode: "episode-4", at: 603, kind: "attempt-ended", challenge: "build-house-of-cards", attempt: "adam-tom-house-of-cards-2", team: "adam-tom", outcome: "failed" },
      { episode: "episode-4", at: 790, kind: "attempt-started", challenge: "build-house-of-cards", attempt: "adam-tom-house-of-cards-3", team: "adam-tom" },
      { episode: "episode-4", at: 839.9, kind: "attempt-ended", challenge: "build-house-of-cards", attempt: "adam-tom-house-of-cards-3", team: "adam-tom", outcome: "completed" },
      { episode: "episode-4", at: 839.9, kind: "completed", challenge: "build-house-of-cards", team: "adam-tom" },
    ]);
    const state = replay(episodeEnd("episode-4"));
    expect(state.unlocks["sam-ben"].has("Osaka")).toBe(true);
    expect(state.unlocks["adam-tom"].has("Osaka")).toBe(true);
    expect(state.locations).toEqual({
      "sam-ben": "kyoto-station",
      "adam-tom": "kyoto-station",
    });
  });

  it("splits Episode 1 failed batting and suikawari attempts from their retries", () => {
    expect(
      seasonNineteenChallengeEvents.filter(
        (event) =>
          event.episode === "episode-1" &&
          (event.challenge === "survive-the-batting-cage" ||
            event.challenge === "play-suikawari") &&
          event.kind !== "revealed" &&
          event.kind !== "completed" &&
          event.attempt !== "adam-tom-batting-1",
      ),
    ).toEqual([
      { episode: "episode-1", at: 2528, kind: "attempt-started", attempt: "adam-tom-suikawari-1", team: "adam-tom", challenge: "play-suikawari" },
      { episode: "episode-1", at: 2561, kind: "attempt-started", attempt: "sam-ben-batting-1", team: "sam-ben", challenge: "survive-the-batting-cage" },
      { episode: "episode-1", at: 2850, kind: "attempt-ended", attempt: "sam-ben-batting-1", team: "sam-ben", challenge: "survive-the-batting-cage", outcome: "failed" },
      { episode: "episode-1", at: 3044, kind: "attempt-ended", attempt: "adam-tom-suikawari-1", team: "adam-tom", challenge: "play-suikawari", outcome: "failed" },
      { episode: "episode-1", at: 3082, kind: "attempt-started", attempt: "sam-ben-batting-2", team: "sam-ben", challenge: "survive-the-batting-cage" },
      { episode: "episode-1", at: 3129.8, kind: "attempt-ended", attempt: "sam-ben-batting-2", team: "sam-ben", challenge: "survive-the-batting-cage", outcome: "completed" },
      { episode: "episode-1", at: 3339, kind: "attempt-started", attempt: "adam-tom-suikawari-2", team: "adam-tom", challenge: "play-suikawari" },
      { episode: "episode-1", at: 3385.2, kind: "attempt-ended", attempt: "adam-tom-suikawari-2", team: "adam-tom", challenge: "play-suikawari", outcome: "completed" },
    ]);
  });
});
