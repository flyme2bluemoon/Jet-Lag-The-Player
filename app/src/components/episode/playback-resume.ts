/**
 * Carries playback across development reloads: full page reloads and Fast
 * Refresh remounts. Production visits never resume.
 */
const STORAGE_KEY = "jet-lag:playback-resume";
const isEnabled = process.env.NODE_ENV === "development";

type PlaybackResume = {
    videoId: string;
    /** The URL's `t` value, so that editing it overrides the saved position. */
    startParam: string | null;
    at: number;
    wasPlaying: boolean;
};

export function savePlaybackResume(resume: PlaybackResume) {
    if (!isEnabled) return;
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(resume));
    } catch {
        // Storage can be unavailable; resuming is only a convenience.
    }
}

/** Reads the saved position, discarding one from another video or `t` value. */
export function readPlaybackResume(
    videoId: string,
    startParam: string | null,
): PlaybackResume | null {
    if (!isEnabled) return null;
    try {
        const saved: unknown = JSON.parse(
            sessionStorage.getItem(STORAGE_KEY) ?? "null",
        );
        if (
            isPlaybackResume(saved) &&
            saved.videoId === videoId &&
            saved.startParam === startParam
        ) {
            return saved;
        }
        sessionStorage.removeItem(STORAGE_KEY);
    } catch {
        // Unreadable storage is equivalent to having nothing to resume.
    }
    return null;
}

function isPlaybackResume(value: unknown): value is PlaybackResume {
    return (
        typeof value === "object" &&
        value !== null &&
        "videoId" in value &&
        typeof value.videoId === "string" &&
        "startParam" in value &&
        (value.startParam === null || typeof value.startParam === "string") &&
        "at" in value &&
        typeof value.at === "number" &&
        value.at >= 0 &&
        "wasPlaying" in value &&
        typeof value.wasPlaying === "boolean"
    );
}
