import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { colors, mark, motion, radius } from '../theme';

const { box, stroke, short, long } = mark.check;
const CORNER = short.length / (short.length + long.length);

/** A check drawn as one stroke, then two gentle pulses of the circle. */
export function SuccessMark() {
  const isReduced = useReducedMotion();
  const drawn = useSharedValue(isReduced ? 1 : 0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (isReduced) return;
    drawn.value = withTiming(1, motion.success.draw);
    pulse.value = withDelay(
      motion.success.draw.duration,
      withRepeat(withTiming(motion.success.scale, motion.success.pulse), 4, true),
    );
  }, [drawn, isReduced, pulse]);

  const beat = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  return (
    <Animated.View style={[styles.circle, beat]} accessible accessibilityRole="image" accessibilityLabel="Booked">
      <View style={styles.check}>
        <Stroke progress={drawn} from={0} to={CORNER} arm={short} />
        <Stroke progress={drawn} from={CORNER} to={1} arm={long} />
      </View>
    </Animated.View>
  );
}

type StrokeProps = { progress: SharedValue<number>; from: number; to: number; arm: typeof short | typeof long };

function Stroke({ progress, from, to, arm: { length, start, top, turn } }: StrokeProps) {
  const fill = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(progress.value, [from, to], [-length, 0], Extrapolation.CLAMP) }],
  }));
  return (
    <View style={[styles.stroke, { width: length, start, top, transform: [{ rotate: turn }] }]}>
      <Animated.View style={[styles.ink, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: mark.success,
    height: mark.success,
    borderRadius: radius.chip,
    backgroundColor: colors.sea,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: box,
  stroke: { position: 'absolute', height: stroke, borderRadius: stroke / 2, overflow: 'hidden' },
  ink: { flex: 1, borderRadius: stroke / 2, backgroundColor: colors.night },
});
