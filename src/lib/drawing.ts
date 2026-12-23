import { MAX_ATTEMPT_GAP_MS } from "./images";
import type { Illustration } from "./types";

/**
 * Whether a picture really is being drawn right now. A job that has been "generating" for longer than
 * one attempt can take was interrupted (server restart, crash, a host's time limit) and can be restarted.
 */
export function isDrawing(ill: Illustration | undefined) {
  if (ill?.status !== "generating" || !ill.startedAt) return false;
  return Date.now() - Date.parse(ill.startedAt) < MAX_ATTEMPT_GAP_MS;
}

/** The illustration as the browser should see it: an interrupted job is "pending" again, so the page restarts it. */
export function publicIllustration(ill: Illustration): Illustration {
  if (ill.status !== "generating" || isDrawing(ill)) return ill;
  return { ...ill, status: "pending", startedAt: undefined, attempt: undefined, retryReason: undefined };
}
