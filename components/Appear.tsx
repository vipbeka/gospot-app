import { useEffect, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { motion } from '../theme';
import { useSwapped } from './CrossFade';

type Props = {
  index: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Brings list items in one after another. Items past the cap, or in a list that cross-fades, are simply there. */
export function Appear({ index, children, style }: Props) {
  const isReduced = useReducedMotion();
  const { step, cap, rise } = motion.stagger;
  const isSwapped = useSwapped();
  const isStill = isSwapped || index >= cap;
  const shown = useSharedValue(isStill ? 1 : 0);

  useEffect(() => {
    if (isStill) return;
    shown.value = isReduced ? withTiming(1, motion.reduced) : withDelay(index * step, withTiming(1, motion.state));
  }, [index, isReduced, isStill, shown, step]);

  const animated = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: isReduced ? 0 : (1 - shown.value) * rise }],
  }));

  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}
