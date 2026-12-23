import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { LinearTransition, useReducedMotion } from 'react-native-reanimated';

import { motion } from '../theme';

const slide = LinearTransition.duration(motion.state.duration).easing(motion.state.easing);

/** Slides to its new place when something above it opens or closes. */
export function Reflow({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const isReduced = useReducedMotion();
  return (
    <Animated.View layout={isReduced ? undefined : slide} style={style}>
      {children}
    </Animated.View>
  );
}
