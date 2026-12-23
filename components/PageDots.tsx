import { StyleSheet, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { colors, layout, radius, space } from '../theme';
import { Pressable } from './Pressable';

const SLOT = layout.dot + space.s8;
const STRETCH = layout.dotActive - layout.dot;

type Props = {
  count: number;
  index: number;
  progress: SharedValue<number>;
  /** Moves on without a swipe, for keyboards and switch control. */
  onNext?: () => void;
};

/** A long marker that travels over a line of dots, so nothing changes size. */
export function PageDots({ count, index, progress, onNext }: Props) {
  const marker = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(progress.value, [0, count - 1], [0, (count - 1) * SLOT], Extrapolation.CLAMP) },
    ],
  }));

  const label = `Page ${index + 1} of ${count}`;
  const dots = (
    <View style={[styles.track, { width: (count - 1) * SLOT + layout.dotActive }]}>
      {Array.from({ length: count }, (_, page) => (
        <Dot key={page} page={page} progress={progress} />
      ))}
      <Animated.View style={[styles.marker, marker]} />
    </View>
  );

  if (!onNext) {
    return (
      <View style={styles.area} accessible accessibilityLabel={label}>
        {dots}
      </View>
    );
  }
  return (
    <Pressable label={label} hint="Shows the next page" isRepeatable onPress={onNext} style={styles.area}>
      {dots}
    </Pressable>
  );
}

function Dot({ page, progress }: { page: number; progress: SharedValue<number> }) {
  const slide = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(progress.value - page), [0, 0.4, 1], [0, 0.5, 0.5], Extrapolation.CLAMP),
    transform: [
      { translateX: page * SLOT + interpolate(page - progress.value, [0, 1], [0, STRETCH], Extrapolation.CLAMP) },
    ],
  }));
  return <Animated.View style={[styles.dot, slide]} />;
}

const styles = StyleSheet.create({
  area: { minWidth: layout.hit, height: layout.hit, alignItems: 'center', justifyContent: 'center' },
  track: { height: layout.dot },
  dot: {
    position: 'absolute',
    start: 0,
    width: layout.dot,
    height: layout.dot,
    borderRadius: radius.chip,
    backgroundColor: colors.onNight,
  },
  marker: {
    position: 'absolute',
    start: 0,
    width: layout.dotActive,
    height: layout.dot,
    borderRadius: radius.chip,
    backgroundColor: colors.onNight,
  },
});
