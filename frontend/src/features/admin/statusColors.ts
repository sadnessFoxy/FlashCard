import type { Tone } from "../../theme/tokens";

/** Display order of document statuses in the admin console. */
export const STATUS_ORDER = [
  "READY",
  "PROCESSING",
  "QUEUED",
  "UPLOADED",
  "PAUSED_QUOTA",
  "FAILED",
  "DELETING",
] as const;

/** Bar and dot colours per document status (design canvas, screen 20). */
export const STATUS_COLOR: Record<string, string> = {
  READY: "#2F8A5B",
  PROCESSING: "#0F5F73",
  QUEUED: "#9AA3AB",
  UPLOADED: "#9AA3AB",
  PAUSED_QUOTA: "#D49A1F",
  FAILED: "#C94A4A",
  DELETING: "#C9C3B5",
};

/** Badge tone per document status. */
export const STATUS_TONE: Record<string, Tone> = {
  READY: "success",
  PROCESSING: "primary",
  QUEUED: "neutral",
  UPLOADED: "neutral",
  PAUSED_QUOTA: "warning",
  FAILED: "danger",
  DELETING: "neutral",
};
