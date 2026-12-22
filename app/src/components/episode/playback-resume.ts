/**
 * Remembers where the viewer left each Episode video, in this browser only.
 *
 * In development the exact position and playing state are kept, so playback
 * carries straight on through page reloads and Fast Refresh remounts.
 */
const isDevelopment = process.env.NODE_ENV === "development";
const storageKey = (videoId: string) => `jetlag-resume-${videoId}`;

/** Outside this share of the video, the viewer has barely begun or finished. */
const RESUMABLE_RANGE = isDevelopment ? [0, 1] : [0.05, 0.95];

type PlaybackResume = {
    at: number;
    autoplay: boolean;
};

export function savePlaybackResume(
    videoId: string,
    at: number,
    duration: number,
    wasPlaying: boolean,
) {
    // Without a length, keep whatever was saved before.
    if (!(duration > 0)) return;
    const [start, end] = RESUMABLE_RANGE;
    try {
        if (at > duration * start && at < duration * end) {
            localStorage.setItem(
                storageKey(videoId),
                JSON.stringify({ at: Math.floor(at), wasPlaying }),
            );
        } else {
            localStorage.removeItem(storageKey(videoId));
        }
    } catch {
        // Storage can be unavailable; resuming is only a convenience.
    }
}

export function readPlaybackResume(videoId: string): PlaybackResume | null {
    try {
        const saved = JSON.parse(
            localStorage.getItem(storageKey(videoId)) ?? "null",
        );
        if (!Number.isSafeInteger(saved?.at) || saved.at < 0) return null;
        return {
            at: saved.at,
            autoplay: isDevelopment && saved.wasPlaying === true,
        };
    } catch {
        return null;
    }
}
