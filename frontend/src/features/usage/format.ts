import type { Tone } from "../../theme/tokens";

/** The four daily AI counters shown to the learner, in display order. */
export const USAGE_KINDS = [
  "questions",
  "cards",
  "quizzes",
  "summaries",
] as const;
export type UsageKind = (typeof USAGE_KINDS)[number];

export interface Counter {
  remaining: number;
  limit: number;
}

/** Teal while plenty is left, amber at 20% or less, red when used up. */
export function usageTone({ remaining, limit }: Counter): Tone {
  if (remaining <= 0) return "danger";
  if (limit > 0 && remaining / limit <= 0.2) return "warning";
  return "primary";
}

/** Share of the daily quota still left, 0 to 1. */
export function remainingShare({ remaining, limit }: Counter): number {
  return limit > 0 ? Math.max(0, Math.min(1, remaining / limit)) : 0;
}

/** Hours and minutes from now until the reset (never negative). */
export function timeUntil(
  resetsAt: string,
  now: Date = new Date(),
): { hours: number; minutes: number } {
  const ms = Math.max(0, new Date(resetsAt).getTime() - now.getTime());
  const total = Math.ceil(ms / 60000);
  return { hours: Math.floor(total / 60), minutes: total % 60 };
}
