import { useIsFocused } from 'expo-router';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { colors, layout, motion, radius, space } from '../theme';
import { Text } from './Text';

type Message = { id: number; text: string; since: number };

let current: Message | null = null;
let lastId = 0;
const listeners = new Set<() => void>();

const publish = (next: Message | null) => {
  current = next;
  listeners.forEach((listener) => listener());
};

export function showToast(text: string) {
  lastId += 1;
  publish({ id: lastId, text, since: Date.now() });
  AccessibilityInfo.announceForAccessibility(text);
}

const dismiss = (id: number) => {
  if (current?.id === id) publish(null);
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const read = () => current;

export function Toast({ bottom }: { bottom: number }) {
  const message = useSyncExternalStore(subscribe, read, read);
  const isFocused = useIsFocused();
  if (!message || !isFocused) return null;
  return <ToastBody key={message.id} message={message} bottom={bottom} />;
}

function ToastBody({ message, bottom }: { message: Message; bottom: number }) {
  const isReduced = useReducedMotion();
  const elapsed = useRef(Date.now() - message.since).current;
  const isCarriedOver = elapsed > motion.toast.in.duration;
  const shown = useSharedValue(isCarriedOver ? 1 : 0);

  /* A toast that follows the guest to the next screen keeps its place in time instead of starting over. */
  useEffect(() => {
    const enter = isReduced ? motion.reduced : motion.toast.in;
    const leave = isReduced ? motion.reduced : motion.toast.out;
    const fadeOutAfter = (hold: number) =>
      withDelay(
        hold,
        withTiming(0, leave, (isDone) => {
          if (isDone) runOnJS(dismiss)(message.id);
        }),
        motion.toast.reduceMotion,
      );
    shown.value = isCarriedOver
      ? fadeOutAfter(Math.max(0, motion.toast.hold + motion.toast.in.duration - elapsed))
      : withSequence(withTiming(1, enter), fadeOutAfter(motion.toast.hold));
  }, [elapsed, isCarriedOver, isReduced, message.id, shown]);

  const animated = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: isReduced ? 0 : (1 - shown.value) * motion.toast.rise }],
  }));

  return (
    <View style={[styles.slot, { bottom: bottom + space.s16 }]}>
      <Animated.View style={[styles.toast, animated]}>
        <Text variant="caption" tone="onNight" align="center">
          {message.text}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  slot: {
    position: 'absolute',
    start: layout.gutter,
    end: layout.gutter,
    pointerEvents: 'none',
  },
  toast: {
    minHeight: space.s48,
    borderRadius: radius.button,
    paddingHorizontal: space.s16,
    paddingVertical: space.s8,
    backgroundColor: colors.night,
    justifyContent: 'center',
  },
});
