"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { parseStartTime } from "@/lib/timestamps";
import { readPlaybackResume, savePlaybackResume } from "./playback-resume";

type YouTubePlayerInstance = {
    destroy: () => void;
    getAvailablePlaybackRates: () => number[];
    getCurrentTime: () => number;
    getDuration: () => number;
    getIframe: () => HTMLIFrameElement;
    getOption: (module: string, option: string) => unknown;
    getPlaybackRate: () => number;
    getPlayerState: () => number;
    isMuted: () => boolean;
    mute: () => void;
    pauseVideo: () => void;
    playVideo: () => void;
    seekTo: (seconds: number, allowSeekAhead: boolean) => void;
    setOption: (module: string, option: string, value: unknown) => void;
    setPlaybackRate: (rate: number) => void;
    unMute: () => void;
};

type YouTubePlayerStateChangeEvent = {
    data: number;
};

const YOUTUBE_PLAYER_STATE_ENDED = 0;
const YOUTUBE_PLAYER_STATE_PLAYING = 1;
const YOUTUBE_PLAYER_STATE_PAUSED = 2;
const TIME_UPDATE_INTERVAL_MS = 250;
/** How long to keep playing before starting over is no longer offered. */
const RESTART_OFFER_MS = 10_000;

type CaptionTrack = {
    languageCode: string;
};

function isCaptionTrack(value: unknown): value is CaptionTrack {
    return (
        typeof value === "object" &&
        value !== null &&
        "languageCode" in value &&
        typeof value.languageCode === "string"
    );
}

function isEditableTarget(target: EventTarget | null) {
    return (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
            target.matches("input, textarea, select, [role='textbox']"))
    );
}

type YouTubeNamespace = {
    Player: new (
        element: HTMLElement,
        options: {
            videoId: string;
            playerVars: Record<string, number | string>;
            events: {
                onReady: () => void;
                onStateChange: (event: YouTubePlayerStateChangeEvent) => void;
            };
        },
    ) => YouTubePlayerInstance;
};

declare global {
    interface Window {
        YT?: YouTubeNamespace;
        onYouTubeIframeAPIReady?: () => void;
    }
}

/**
 * Videos and the `t` that already started them. Reopening an Episode from a
 * plain link brings its `t` back, because Next.js caches its first URL.
 */
const usedStarts = new Set<string>();

/** Drops a used `t`, so that a refresh resumes instead of jumping back to it. */
function removeStartParam() {
    const url = new URL(window.location.href);
    url.searchParams.delete("t");
    window.history.replaceState(null, "", url);
}

type YouTubePlayerProps = {
    label: string;
    title: string;
    videoId: string;
    onTimeChange?: (seconds: number) => void;
};

export function YouTubePlayer({
    label,
    title,
    videoId,
    onTimeChange,
}: YouTubePlayerProps) {
    const hostRef = useRef<HTMLDivElement>(null);
    const restartRef = useRef<() => void>(null);
    const [offersRestart, setOffersRestart] = useState(false);

    useEffect(() => {
        let player: YouTubePlayerInstance | null = null;
        let timer: ReturnType<typeof setInterval> | null = null;
        let cancelled = false;
        let isReady = false;
        let isPlaying = false;
        let lastCaptionTrack: CaptionTrack | null = null;
        // Read directly rather than through `useSearchParams`, which would opt
        // the statically rendered Episode pages into a Suspense boundary.
        let startParam = new URLSearchParams(window.location.search).get("t");
        const startKey = `${videoId}:${startParam}`;
        if (startParam !== null && usedStarts.has(startKey)) {
            removeStartParam();
            startParam = null;
        }
        const linkedStart = parseStartTime(startParam);
        const resume =
            linkedStart === null ? readPlaybackResume(videoId) : null;
        const startAt = linkedStart ?? resume?.at ?? null;
        let hasPlayed = false;
        let lastSavedAt: number | null = null;
        let offerTimer: ReturnType<typeof setTimeout> | undefined;
        // Unlike `isPlaying`, this stays true while a playing video buffers.
        let wasPlaying = false;
        // Where playback will begin. The player reports unreliable times until
        // it first plays, so this stands in for them and is then cleared.
        let pendingStart = startAt;

        const stopTimer = () => {
            if (!timer) return;
            clearInterval(timer);
            timer = null;
        };

        const emitCurrentTime = () => {
            if (!player || !onTimeChange) return;
            const nextTime = pendingStart ?? player.getCurrentTime();
            if (Number.isFinite(nextTime)) onTimeChange(nextTime);
        };

        const startTimer = () => {
            stopTimer();
            emitCurrentTime();

            if (!isPlaying || document.hidden || !onTimeChange) return;
            timer = setInterval(emitCurrentTime, TIME_UPDATE_INTERVAL_MS);
        };

        const saveResume = () => {
            // Until it plays, the previously saved position is still current.
            if (!player || !hasPlayed) return;
            const at = player.getCurrentTime();
            // An idle tab must not overwrite newer progress from another tab.
            if (at === lastSavedAt) return;
            lastSavedAt = at;
            savePlaybackResume(videoId, at, player.getDuration(), wasPlaying);
        };

        const handleVisibilityChange = () => {
            if (document.hidden) {
                // Mobile browsers may discard a hidden page without notice.
                saveResume();
                stopTimer();
                return;
            }

            if (isPlaying) startTimer();
        };

        const seekTo = (seconds: number) => {
            if (!player) return;
            if (pendingStart !== null) pendingStart = seconds;
            setOffersRestart(false);
            player.seekTo(seconds, true);
            // The player reports its old position until the seek completes.
            onTimeChange?.(seconds);
        };

        const seekBy = (seconds: number) => {
            if (!player) return;
            const currentTime = pendingStart ?? player.getCurrentTime();
            // The duration is 0 until the video's metadata loads.
            const duration = player.getDuration() || Infinity;
            const nextTime = Math.max(
                0,
                Math.min(currentTime + seconds, duration),
            );
            seekTo(nextTime);
        };

        const changePlaybackRate = (direction: -1 | 1) => {
            if (!player) return;
            const rates = player.getAvailablePlaybackRates();
            const currentRate = player.getPlaybackRate();
            const currentIndex = rates.indexOf(currentRate);
            const nextIndex = Math.max(
                0,
                Math.min(
                    currentIndex + direction,
                    rates.length - 1,
                ),
            );
            const nextRate = rates[nextIndex];
            if (nextRate !== undefined) player.setPlaybackRate(nextRate);
        };

        const toggleCaptions = () => {
            if (!player) return;
            const currentTrack = player.getOption("captions", "track");

            if (isCaptionTrack(currentTrack)) {
                lastCaptionTrack = currentTrack;
                player.setOption("captions", "track", {});
                return;
            }

            const trackList = player.getOption("captions", "tracklist");
            const firstTrack = Array.isArray(trackList)
                ? trackList.find(isCaptionTrack)
                : undefined;
            const nextTrack = lastCaptionTrack ?? firstTrack;
            if (nextTrack) player.setOption("captions", "track", nextTrack);
        };

        const toggleFullscreen = () => {
            if (!player) return;
            const iframe = player.getIframe();

            if (document.fullscreenElement) {
                void document.exitFullscreen();
            } else {
                void iframe.requestFullscreen();
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (
                !player ||
                !isReady ||
                event.defaultPrevented ||
                event.ctrlKey ||
                event.metaKey ||
                event.altKey ||
                isEditableTarget(event.target)
            ) {
                return;
            }

            const key = event.key.toLowerCase();
            const target = event.target;
            const spaceActivatesControl =
                key === " " &&
                target instanceof HTMLElement &&
                target.matches("button, a, summary, [role='button']");
            if (spaceActivatesControl) return;

            let handled = true;

            switch (key) {
                case " ":
                case "k":
                    if (player.getPlayerState() === YOUTUBE_PLAYER_STATE_PLAYING) {
                        player.pauseVideo();
                    } else {
                        player.playVideo();
                    }
                    break;
                case "arrowleft":
                    seekBy(-5);
                    break;
                case "arrowright":
                    seekBy(5);
                    break;
                case "j":
                    seekBy(-10);
                    break;
                case "l":
                    seekBy(10);
                    break;
                case "<":
                    changePlaybackRate(-1);
                    break;
                case ">":
                    changePlaybackRate(1);
                    break;
                case "f":
                    toggleFullscreen();
                    break;
                case "c":
                    toggleCaptions();
                    break;
                case "m":
                    if (player.isMuted()) {
                        player.unMute();
                    } else {
                        player.mute();
                    }
                    break;
                default:
                    handled = false;
            }

            if (handled) event.preventDefault();
        };

        window.addEventListener("pagehide", saveResume);
        document.addEventListener("visibilitychange", handleVisibilityChange);
        document.addEventListener("keydown", handleKeyDown);

        const createPlayer = () => {
            if (cancelled || !hostRef.current || !window.YT) return;
            player = new window.YT.Player(hostRef.current, {
                videoId,
                playerVars: {
                    color: "white",
                    controls: 1,
                    enablejsapi: 1,
                    fs: 1,
                    iv_load_policy: 3,
                    origin: window.location.origin,
                    playsinline: 1,
                    rel: 0,
                    ...(startAt !== null && { start: startAt }),
                    ...(resume?.autoplay && { autoplay: 1 }),
                },
                events: {
                    onReady: () => {
                        if (cancelled || !player) return;
                        isReady = true;
                        // YouTube plays from the beginning in this case.
                        const duration = player.getDuration();
                        if (
                            pendingStart !== null &&
                            duration > 0 &&
                            pendingStart >= duration
                        ) {
                            pendingStart = 0;
                        }
                        emitCurrentTime();
                        restartRef.current = () => {
                            seekTo(0);
                            player?.playVideo();
                        };
                        if (resume && !resume.autoplay && pendingStart) {
                            setOffersRestart(true);
                        }
                    },
                    onStateChange: (event) => {
                        if (cancelled) return;
                        isPlaying = event.data === YOUTUBE_PLAYER_STATE_PLAYING;
                        clearTimeout(offerTimer);
                        if (isPlaying) {
                            pendingStart = null;
                            wasPlaying = true;
                            if (!hasPlayed) {
                                hasPlayed = true;
                                if (startParam !== null) {
                                    usedStarts.add(startKey);
                                    removeStartParam();
                                }
                            }
                            offerTimer = setTimeout(
                                () => setOffersRestart(false),
                                RESTART_OFFER_MS,
                            );
                            startTimer();
                            return;
                        }
                        if (
                            event.data === YOUTUBE_PLAYER_STATE_PAUSED ||
                            event.data === YOUTUBE_PLAYER_STATE_ENDED
                        ) {
                            wasPlaying = false;
                            saveResume();
                        }
                        emitCurrentTime();
                        stopTimer();
                    },
                },
            });
        };

        // Show the right Game state without waiting for YouTube to load.
        if (startAt !== null) onTimeChange?.(startAt);

        if (window.YT?.Player) {
            createPlayer();
        } else {
            const previousReady = window.onYouTubeIframeAPIReady;
            window.onYouTubeIframeAPIReady = () => {
                previousReady?.();
                createPlayer();
            };

            if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
                const script = document.createElement("script");
                script.src = "https://www.youtube.com/iframe_api";
                script.async = true;
                document.head.appendChild(script);
            }
        }

        return () => {
            saveResume();
            clearTimeout(offerTimer);
            setOffersRestart(false);
            cancelled = true;
            isReady = false;
            window.removeEventListener("pagehide", saveResume);
            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange,
            );
            document.removeEventListener("keydown", handleKeyDown);
            stopTimer();
            player?.destroy();
        };
    }, [onTimeChange, videoId]);

    return (
        <section className="video-panel relative w-full" aria-label={`${label} video player`}>
            <div className="border-paper/35 bg-player tablet:rounded-lg tablet:border tablet:shadow-player relative aspect-video w-full overflow-hidden border-y">
                <div
                    ref={hostRef}
                    className="absolute inset-0 size-full [&>iframe]:size-full [&>iframe]:border-0"
                    title={`${label}: ${title}`}
                />
            </div>
            {/*
             * Hangs from the player like a tab, because YouTube forbids covering
             * the video. It crosses the dashboard's gap-5 into the padding of
             * the card below; the pseudo-element extends its tap area further.
             */}
            {offersRestart && (
                <Button
                    size="sm"
                    className="border-paper/35 bg-player text-challenge-card-paper hover:bg-jet-lag-navy-blue animate-in fade-in font-heading absolute inset-x-0 top-full z-20 mx-auto w-fit rounded-t-none rounded-b-lg border-t-0 px-4 text-sm font-bold uppercase after:absolute after:inset-x-0 after:top-0 after:-bottom-2 active:not-aria-[haspopup]:translate-y-0 focus-visible:ring-inset motion-reduce:animate-none"
                    onClick={() => restartRef.current?.()}
                >
                    <RotateCcw aria-hidden="true" />
                    Start from the beginning
                </Button>
            )}
        </section>
    );
}
