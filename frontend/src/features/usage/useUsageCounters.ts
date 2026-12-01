import { useUsage } from "../chat/hooks";
import type { Counter, UsageKind } from "./format";

/** The usage endpoint reshaped into one counter per feature. */
export function useUsageCounters() {
  const usage = useUsage();
  const data = usage.data;
  const counters: Record<UsageKind, Counter> | null = data
    ? {
        questions: { remaining: data.remaining, limit: data.daily_limit },
        cards: {
          remaining: data.card_suggestions.remaining,
          limit: data.card_suggestions.daily_limit,
        },
        quizzes: {
          remaining: data.quizzes.remaining,
          limit: data.quizzes.daily_limit,
        },
        summaries: {
          remaining: data.summaries.remaining,
          limit: data.summaries.daily_limit,
        },
      }
    : null;
  return { counters, resetsAt: data?.resets_at ?? null, query: usage };
}
