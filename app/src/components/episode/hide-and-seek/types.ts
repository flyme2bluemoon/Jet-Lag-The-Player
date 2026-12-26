import type { EpisodeTimestamp } from "@/lib/timestamps";

/** The three players in every individual Hide + Seek season. */
export type HideAndSeekPlayerId = "sam" | "adam" | "ben";

export type TrackerCoordinate = [longitude: number, latitude: number];

type TrackerWaypoint = {
    label: string;
    coordinate: TrackerCoordinate;
};

export type SeekersTrackerState = {
    id: string;
    /** A place name, or `Origin → Destination` while in transit. */
    label: string;
    startedAt: EpisodeTimestamp;
    endsAt: EpisodeTimestamp | null;
} & (
    | { kind: "point"; coordinate: TrackerCoordinate }
    | {
        kind: "transit";
        route: readonly TrackerCoordinate[];
        waypoints: readonly TrackerWaypoint[];
    }
);
