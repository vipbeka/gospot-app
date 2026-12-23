import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Keyboard, type TextInputInstance } from 'react-native';
import Animated, {
  scrollTo,
  useAnimatedReaction,
  useSharedValue,
  withTiming,
  type AnimatedRef,
  type SharedValue,
} from 'react-native-reanimated';

import { motion, space } from '../theme';

type Reveal = (input: TextInputInstance) => void;

const RevealContext = createContext<Reveal | null>(null);

export const KeyboardScope = RevealContext.Provider;

/** Lets a field ask its scroll container to bring it above the keyboard. */
export const useReveal = () => useContext(RevealContext);

export function useKeyboardOpen() {
  const [isOpen, setOpen] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardWillShow', () => setOpen(true));
    const hide = Keyboard.addListener('keyboardWillHide', () => setOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return isOpen;
}

/** Keeps the focused field 24pt above the keyboard, or above the bar that rides on it. */
export function useKeyboardReveal(
  scroll: AnimatedRef<Animated.ScrollView>,
  offset: SharedValue<number>,
  barHeight: number,
): Reveal {
  const focused = useRef<TextInputInstance | null>(null);
  const keyboardTop = useRef<number | null>(null);
  const bar = useRef(barHeight);
  const target = useSharedValue(-1);
  bar.current = barHeight;

  useAnimatedReaction(
    () => target.value,
    (next, previous) => {
      if (next >= 0 && next !== previous) scrollTo(scroll, 0, next, false);
    },
  );

  const move = useCallback(() => {
    const top = keyboardTop.current;
    if (top === null) return;
    focused.current?.measureInWindow((_x, y, _width, height) => {
      const hidden = y + height + space.s24 + bar.current - top;
      if (hidden <= 0) return;
      target.value = offset.value;
      target.value = withTiming(offset.value + hidden, motion.state);
    });
  }, [offset, target]);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', ({ endCoordinates }) => {
      keyboardTop.current = endCoordinates.screenY;
      move();
    });
    const hide = Keyboard.addListener('keyboardWillHide', () => {
      keyboardTop.current = null;
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, [move]);

  return useCallback(
    (input: TextInputInstance) => {
      focused.current = input;
      move();
    },
    [move],
  );
}
