import type { LiveDashboard } from "./season-types";

export const seasonNineteen = {
  episodes: [
    {
      slug: "episode-1",
      label: "Episode 1",
      title: "Never Believe in Yourself",
      video: "Lhx1j6FShA8",
      image: "/thumbnails/season-19/episode-1.jpg",
    },
    {
      slug: "episode-2",
      label: "Episode 2",
      title: "Is There a Catch?",
      video: "CSksN3XLepQ",
      image: "/thumbnails/season-19/episode-2.jpg",
    },
    {
      slug: "episode-3",
      label: "Episode 3",
      title: "The Man on the Hill",
      video: "uzr_gkc81SQ",
      image: "/thumbnails/season-19/episode-3.jpg",
    },
    {
      slug: "episode-4",
      label: "Episode 4",
      title: "Bamboozled",
      video: "u_lWztXd9jw",
      image: "/thumbnails/season-19/episode-4.jpg",
    },
    {
      slug: "episode-5",
      label: "Episode 5",
      title: "Shinkansen Shuffle",
      video: "UTigBRy4EWA",
      image: "/thumbnails/season-19/episode-5.jpg",
    },
    {
      slug: "episode-6",
      label: "Episode 6",
      title: "Bused, Bust",
      video: "xBJ3EvFzHRk",
      image: "/thumbnails/season-19/episode-6.jpg",
    },
    {
      slug: "episode-7",
      label: "Episode 7",
      title: "Go, Man, Go",
      video: "31b669NGSbU",
      image: "/thumbnails/season-19/episode-7.jpg",
    },
    {
      slug: "finale",
      label: "Finale",
      title: "Never Stop Moving",
      video: "gy662sV58fY",
      image: "/thumbnails/season-19/finale.jpg",
    },
  ],
} as const satisfies LiveDashboard;
