/**
 * Track layout shared by the "How it works" 3D scene and its section (kept free of three.js so the
 * section can import it without pulling the 3D chunk into the page bundle).
 */
export const TRACK_START = -6.6;
export const TRACK_END = 6.6;
export const STATION_X = [-4.8, -1.6, 1.6, 4.8] as const;
/** A station wakes up when the roll is this close to it. */
export const STATION_REACH = 0.25;

/** Scroll progress (0-1) at which each station lights up. */
export const STATION_PROGRESS = STATION_X.map((x) => (x - STATION_REACH - TRACK_START) / (TRACK_END - TRACK_START));

/** Number of stations reached at a given progress (0-4). */
export function stationsReached(progress: number): number {
  return STATION_PROGRESS.filter((p) => progress >= p).length;
}
