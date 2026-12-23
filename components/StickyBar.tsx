import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { border, colors, layout, motion, shadow, space } from '../theme';
import { useKeyboardOpen } from './KeyboardScope';

type Props = {
  /** Reading side: what is being decided. */
  start?: ReactNode;
  /** Action side. */
  end: ReactNode;
  /** A row that sits on top of the bar and shares its surface. */
  summary?: ReactNode;
  size?: 'regular' | 'slim';
  isHidden?: boolean;
  /** No surface of its own, for a lone button on the page. It keeps 16pt of air above the keyboard. */
  isBare?: boolean;
};

export function StickyBar({ start, end, summary, size = 'regular', isHidden = false, isBare = false }: Props) {
  const insets = useSafeAreaInsets();
  const isKeyboardOpen = useKeyboardOpen();
  const isReduced = useReducedMotion();

  const shown = useSharedValue(0);

  useEffect(() => {
    shown.value = withTiming(isHidden ? 0 : 1, isReduced ? motion.reduced : motion.sticky);
  }, [isHidden, isReduced, shown]);

  const animated = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: isReduced ? 0 : (1 - shown.value) * motion.sticky.rise }],
  }));

  const floor = isBare ? space.s16 : 0;
  const paddingBottom = isKeyboardOpen ? floor : Math.max(insets.bottom, floor);

  return (
    <Animated.View
      style={[!isBare && styles.bar, { paddingBottom }, animated]}
      pointerEvents={isHidden ? 'none' : 'auto'}
      accessibilityElementsHidden={isHidden}
    >
      {summary}
      <View style={[styles.row, size === 'slim' && styles.slim, isBare && styles.bare]}>
        {start ? <View style={styles.start}>{start}</View> : null}
        <View style={start ? styles.end : styles.fill}>{end}</View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.card,
    borderTopWidth: border.line,
    borderTopColor: colors.line,
    ...shadow.sticky,
  },
  row: {
    minHeight: layout.stickyBar,
    paddingHorizontal: layout.gutter,
    paddingVertical: space.s8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s16,
  },
  slim: { minHeight: layout.resultsBar },
  bare: { minHeight: 0, paddingVertical: 0 },
  start: { flex: 1 },
  end: { minWidth: '44%' },
  fill: { flex: 1 },
});
