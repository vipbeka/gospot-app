import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';

import { money } from '../lib/format';
import { border, colors, haptics, layout, mark, radius } from '../theme';

type Props = {
  min: number;
  max: number;
  step: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
};

export function RangeSlider({ min, max, step, value, onChange }: Props) {
  const [width, setWidth] = useState(0);
  const span = width - layout.hit;
  const toOffset = (amount: number) => ((amount - min) / (max - min)) * span;
  const low = useSharedValue(0);
  const high = useSharedValue(0);
  const [from, to] = value;

  useEffect(() => {
    if (width === 0) return;
    low.value = ((from - min) / (max - min)) * span;
    high.value = ((to - min) / (max - min)) * span;
  }, [from, high, low, max, min, span, to, width]);

  const commit = (edge: 'low' | 'high', offset: number) => {
    const amount = min + Math.round(((offset / span) * (max - min)) / step) * step;
    const next: [number, number] = edge === 'low' ? [Math.min(amount, to - step), to] : [from, Math.max(amount, from + step)];
    if (next[0] === from && next[1] === to) return;
    haptics.selection();
    onChange(next);
  };

  const filled = useAnimatedStyle(() => ({
    transform: [
      { translateX: low.value + layout.hit / 2 },
      { scaleX: Math.max(0, high.value - low.value) / Math.max(1, width) },
    ],
  }));

  const gap = (step / (max - min)) * span;

  return (
    <View style={styles.area} onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}>
      <View style={styles.track} />
      {width > 0 ? (
        <>
          <Animated.View style={[styles.filled, { width }, filled]} />
          <Thumb
            label="Lowest price"
            amount={from}
            offset={low}
            floor={0}
            ceiling={toOffset(to) - gap}
            onMove={(offset) => commit('low', offset)}
            onStep={(direction) => commit('low', toOffset(Math.max(min, from + direction * step)))}
          />
          <Thumb
            label="Highest price"
            amount={to}
            offset={high}
            floor={toOffset(from) + gap}
            ceiling={span}
            onMove={(offset) => commit('high', offset)}
            onStep={(direction) => commit('high', toOffset(Math.min(max, to + direction * step)))}
          />
        </>
      ) : null}
    </View>
  );
}

type ThumbProps = {
  label: string;
  amount: number;
  offset: SharedValue<number>;
  floor: number;
  ceiling: number;
  onMove: (offset: number) => void;
  onStep: (direction: 1 | -1) => void;
};

function Thumb({ label, amount, offset, floor, ceiling, onMove, onStep }: ThumbProps) {
  const origin = useSharedValue(0);

  const drag = usePanGesture({
    activeOffsetX: [-4, 4],
    failOffsetY: [-16, 16],
    onActivate: () => {
      'worklet';
      origin.value = offset.value;
    },
    onUpdate: (event) => {
      'worklet';
      const next = Math.min(ceiling, Math.max(floor, origin.value + event.translationX));
      offset.value = next;
      runOnJS(onMove)(next);
    },
  });

  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: offset.value }] }));

  return (
    <GestureDetector gesture={drag}>
      <Animated.View
        style={[styles.hit, slide]}
        accessible
        focusable
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ text: money(amount) }}
        accessibilityActions={[
          { name: 'increment', label: 'Increase' },
          { name: 'decrement', label: 'Decrease' },
        ]}
        onAccessibilityAction={({ nativeEvent }) => onStep(nativeEvent.actionName === 'increment' ? 1 : -1)}
      >
        <View style={styles.thumb} />
      </Animated.View>
    </GestureDetector>
  );
}

const THUMB = 28;

const styles = StyleSheet.create({
  /** The thumbs line up with the page edges. Only their touch area reaches past them. */
  area: { height: layout.hit, marginHorizontal: (THUMB - layout.hit) / 2, justifyContent: 'center' },
  track: {
    position: 'absolute',
    start: layout.hit / 2,
    end: layout.hit / 2,
    height: mark.bar,
    borderRadius: radius.chip,
    backgroundColor: colors.line,
  },
  filled: {
    position: 'absolute',
    start: 0,
    height: mark.bar,
    backgroundColor: colors.night,
    transformOrigin: 'left center',
  },
  hit: {
    position: 'absolute',
    start: 0,
    width: layout.hit,
    height: layout.hit,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: radius.chip,
    borderWidth: border.focus,
    borderColor: colors.night,
    backgroundColor: colors.card,
  },
});
