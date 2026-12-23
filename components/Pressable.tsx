import { useRef, useState, type ReactNode } from 'react';
import {
  Pressable as NativePressable,
  type AccessibilityRole,
  type AccessibilityState,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { haptics, layout, motion, type HapticName } from '../theme';

const AnimatedPressable = Animated.createAnimatedComponent(NativePressable);

const DOUBLE_TAP_MS = 400;

export function usePressStyle(progress: SharedValue<number>, scale: number = motion.press.scale) {
  const isReduced = useReducedMotion();
  return useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [1, motion.press.opacity]),
    transform: [{ scale: isReduced ? 1 : interpolate(progress.value, [0, 1], [1, scale]) }],
  }));
}

export type PressableProps = {
  children: ReactNode;
  onPress?: () => void;
  label?: string;
  hint?: string;
  role?: AccessibilityRole;
  state?: AccessibilityState;
  haptic?: HapticName;
  isDisabled?: boolean;
  /** Allows quick successive presses, for steppers. */
  isRepeatable?: boolean;
  /** Reports press progress to an ancestor that draws the feedback itself. */
  progress?: SharedValue<number>;
  scale?: number;
  style?: StyleProp<ViewStyle>;
};

export function Pressable({
  children,
  onPress,
  label,
  hint,
  role = 'button',
  state,
  haptic,
  isDisabled = false,
  isRepeatable = false,
  progress,
  scale,
  style,
}: PressableProps) {
  const own = useSharedValue(0);
  const value = progress ?? own;
  const feedback = usePressStyle(own, scale);
  const lastPress = useRef(0);
  const [slop, setSlop] = useState({ x: 0, y: 0 });

  const measure = ({ nativeEvent }: LayoutChangeEvent) => {
    const x = Math.max(0, (layout.hit - nativeEvent.layout.width) / 2);
    const y = Math.max(0, (layout.hit - nativeEvent.layout.height) / 2);
    if (x !== slop.x || y !== slop.y) setSlop({ x, y });
  };

  const press = () => {
    const time = Date.now();
    if (!isRepeatable && time - lastPress.current < DOUBLE_TAP_MS) return;
    lastPress.current = time;
    if (haptic) haptics[haptic]();
    onPress?.();
  };

  return (
    <AnimatedPressable
      accessible
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled: isDisabled, ...state }}
      disabled={isDisabled}
      hitSlop={{ top: slop.y, bottom: slop.y, left: slop.x, right: slop.x }}
      onLayout={measure}
      onPress={press}
      onPressIn={() => {
        value.value = withTiming(1, motion.press.in);
      }}
      onPressOut={() => {
        value.value = withTiming(0, motion.press.out);
      }}
      style={[style, feedback]}
    >
      {children}
    </AnimatedPressable>
  );
}
