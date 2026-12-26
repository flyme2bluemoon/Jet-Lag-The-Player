import type { HideAndSeekPlayerId } from "@/components/episode/hide-and-seek/types";
import type { TailwindThemeColor } from "@/components/episode/types";

export const seasonTwentyPlayers = {
  sam: { name: "Sam", color: "var(--color-jet-lag-yellow)" },
  adam: { name: "Adam", color: "var(--color-jet-lag-green)" },
  ben: { name: "Ben", color: "var(--color-jet-lag-red)" },
} as const satisfies Record<HideAndSeekPlayerId, { name: string; color: TailwindThemeColor }>;

export function formatRunTime(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  return `${hours}h ${minutes.toString().padStart(2, "0")}m ${remainingSeconds.toString().padStart(2, "0")}s`;
}
