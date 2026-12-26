import type { LiveDashboard } from "./season-types";

export const seasonTwenty = {
  episodes: [
    {
      slug: "episode-1",
      label: "Episode 1",
      title: "In The Shadow of Vesuvius",
      video: "PKdZJl1kkuY",
      image: "/thumbnails/season-20/episode-1.jpg",
    },
    {
      slug: "episode-2",
      video: "DAflPPshUA8",
      label: "Episode 2",
      title: "La Dolce Vita",
      image: "/thumbnails/season-20/episode-2.jpg",
    },
  ],
} as const satisfies LiveDashboard;
