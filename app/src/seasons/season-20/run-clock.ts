import type { EpisodeTimestamp } from "@/lib/timestamps";

type ClockAnchor = {
  timestamp: EpisodeTimestamp;
  elapsedSeconds: number;
  // First frame after verified continuous footage. Omit for isolated readings.
  continuousUntil?: EpisodeTimestamp;
};

// Anchors belong to one run, ordered by reveal. Bonuses are scored separately.
export function readRunClock(anchors: readonly ClockAnchor[], current: EpisodeTimestamp) {
  // The episode records 30 fps frame boundaries to the nearest microsecond.
  // Subtract integer microseconds so whole ticks survive floating-point rounding.
  const micros = (seconds: number) => Math.round(seconds * 1_000_000);
  const now = micros(current.at);
  const index = anchors.findLastIndex(({ timestamp }) =>
    timestamp.episode === current.episode && micros(timestamp.at) <= now,
  );
  if (index < 0) return null;
  const anchor = anchors[index]!;

  const end = anchor.continuousUntil;
  const start = micros(anchor.timestamp.at);
  const stop = end?.episode === current.episode ? micros(end.at) : start;
  const lastVisible = Math.max(start, Math.min(now, stop - 1));
  // A few unreadable frames between verified readings should not flash
  // “Last shown”. Hold the same second without extrapolating across the cut.
  const next = anchors[index + 1]?.timestamp;
  const briefGap = end?.episode === current.episode && next?.episode === current.episode
    && micros(next.at) - stop < 1_000_000;
  return {
    elapsedSeconds: anchor.elapsedSeconds + Math.floor((lastVisible - start) / 1_000_000),
    lastKnown: now > lastVisible && !briefGap,
  };
}
