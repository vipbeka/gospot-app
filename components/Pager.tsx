import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { motion } from '../theme';

const RESISTANCE = 0.25;
const FLING = 400;

type Props = {
  count: number;
  index: number;
  onIndexChange: (index: number) => void;
  /** Continuous page position, for dots that follow the finger. */
  progress: SharedValue<number>;
  renderPage: (index: number, width: number) => ReactNode;
  /** While true the drag belongs to the page itself, such as a zoomed photograph. */
  isLocked?: SharedValue<boolean>;
  style?: StyleProp<ViewStyle>;
};

/** Pages in reading order: the next one waits past the end edge. */
export function Pager({ count, index, onIndexChange, progress, renderPage, isLocked, style }: Props) {
  const isReduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const origin = useSharedValue(index);
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (progress.value === index) return;
    if (isReduced) {
      opacity.value = 0;
      progress.value = index;
      opacity.value = withTiming(1, motion.reduced);
      return;
    }
    progress.value = withSpring(index, motion.sheet);
  }, [index, isReduced, opacity, progress]);

  const drag = usePanGesture({
    activeOffsetX: [-12, 12],
    failOffsetY: [-12, 12],
    onActivate: () => {
      'worklet';
      origin.value = progress.value;
    },
    onUpdate: (event) => {
      'worklet';
      if (isReduced || width === 0 || isLocked?.value) return;
      const raw = origin.value - event.translationX / width;
      const last = count - 1;
      if (raw < 0) progress.value = raw * RESISTANCE;
      else if (raw > last) progress.value = last + (raw - last) * RESISTANCE;
      else progress.value = raw;
    },
    onDeactivate: (event) => {
      'worklet';
      if (width === 0 || isLocked?.value) return;
      const start = Math.round(origin.value);
      const travelled = -event.translationX / width;
      const isFlung = Math.abs(event.velocityX) > FLING && Math.sign(-event.velocityX) === Math.sign(travelled);
      const step = isFlung || Math.abs(travelled) > 0.5 ? Math.sign(travelled) : 0;
      const next = Math.min(count - 1, Math.max(0, start + step));
      if (!isReduced) progress.value = withSpring(next, motion.sheet);
      if (next !== start) runOnJS(onIndexChange)(next);
    },
  });

  const slide = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: -progress.value * width }],
  }));

  return (
    <GestureDetector gesture={drag}>
      <View style={[styles.window, style]} onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}>
        <Animated.View style={[styles.row, slide]}>
          {Array.from({ length: count }, (_, page) => (
            <View
              key={page}
              style={{ width }}
              accessibilityElementsHidden={page !== index}
              importantForAccessibility={page === index ? 'auto' : 'no-hide-descendants'}
            >
              {width > 0 ? renderPage(page, width) : null}
            </View>
          ))}
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  window: { overflow: 'hidden' },
  row: { flexGrow: 1, flexDirection: 'row' },
});
