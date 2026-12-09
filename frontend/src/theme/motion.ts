import { useEffect, useState } from "react";
import { AccessibilityInfo, Easing, Platform } from "react-native";

/** Shared motion tokens: every animation in the app uses these. */
export const motion = {
  fast: 140,
  base: 220,
  slow: 320,
  /** Stagger between list items entering. */
  stagger: 40,
  /** Arriving elements decelerate; leaving ones accelerate. */
  enter: Easing.out(Easing.cubic),
  exit: Easing.in(Easing.cubic),
  pressScale: 0.98,
} as const;

/** The native driver is unavailable on web. */
export const nativeDriver = Platform.OS !== "web";

/** True when the user asked the system to reduce motion: show final states at once. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (alive) setReduced(value);
      })
      .catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduced,
    );
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduced;
}
