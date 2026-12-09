import { useRef } from "react";
import { Animated } from "react-native";

import { motion, nativeDriver } from "../../theme/motion";

/** A slight shrink while pressed, springing back on release (no layout change). */
export function usePressScale() {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (value: number) =>
    Animated.spring(scale, {
      toValue: value,
      useNativeDriver: nativeDriver,
      speed: 40,
      bounciness: 4,
    }).start();
  return {
    style: { transform: [{ scale }] },
    onPressIn: () => to(motion.pressScale),
    onPressOut: () => to(1),
  };
}
