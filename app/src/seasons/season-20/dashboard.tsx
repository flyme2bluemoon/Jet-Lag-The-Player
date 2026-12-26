"use client";

import type { EpisodeDashboardProps } from "@/components/episode/types";
import { YouTubePlayer } from "@/components/episode/youtube-player";

export function SeasonTwentyDashboard({ label, title, videoId }: EpisodeDashboardProps) {
  return (
    <div className="mx-auto w-full max-w-6xl">
      <YouTubePlayer label={label} title={title} videoId={videoId} />
    </div>
  );
}
