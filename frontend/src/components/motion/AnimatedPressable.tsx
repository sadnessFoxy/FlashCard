import { useState } from "react";
import {
  Animated,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { usePressScale } from "./usePressScale";

const Base = Animated.createAnimatedComponent(Pressable);

type Props = Omit<PressableProps, "style"> & {
  style?: StyleProp<ViewStyle>;
  /** Extra style while pressed (e.g. a slightly darker surface). */
  pressedStyle?: StyleProp<ViewStyle>;
};

/** Pressable that shrinks slightly while pressed; layout is the same as a Pressable. */
export function AnimatedPressable({
  style,
  pressedStyle,
  onPressIn,
  onPressOut,
  ...rest
}: Props) {
  const press = usePressScale();
  const [pressed, setPressed] = useState(false);
  return (
    <Base
      {...rest}
      onPressIn={(e) => {
        setPressed(true);
        press.onPressIn();
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(false);
        press.onPressOut();
        onPressOut?.(e);
      }}
      style={[style, pressed && pressedStyle, press.style]}
    />
  );
}
