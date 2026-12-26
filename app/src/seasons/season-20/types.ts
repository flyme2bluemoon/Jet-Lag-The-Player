import type { seasonTwenty } from "@/data/season-20";
import type { EpisodeTimestamp } from "@/lib/timestamps";

export type SeasonTwentyEpisodeTimestamp =
  EpisodeTimestamp<(typeof seasonTwenty.episodes)[number]["slug"]>;
