import { useEffect, useState, type RefObject } from 'react';
import { StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { border, colors, cover, mark, motion, radius, space, type } from '../theme';
import { Text } from './Text';

const LENGTH = 6;
const slots = Array.from({ length: LENGTH }, (_, index) => index);

type Status = 'idle' | 'error' | 'success';

type Props = {
  value: string;
  onChange: (code: string) => void;
  status: Status;
  isLocked?: boolean;
  /** Changes each time a code is rejected, which replays the shake. */
  rejections: number;
  inputRef: RefObject<TextInputInstance | null>;
};

export function OTPInput({ value, onChange, status, isLocked = false, rejections, inputRef }: Props) {
  const isReduced = useReducedMotion();
  const [isFocused, setFocused] = useState(false);
  const offset = useSharedValue(0);

  useEffect(() => {
    if (rejections === 0 || isReduced) return;
    const { distance, duration } = motion.shake;
    const step = { duration: duration / 6, reduceMotion: motion.press.in.reduceMotion };
    offset.value = withSequence(
      withTiming(distance, step),
      withTiming(-distance, step),
      withTiming(distance, step),
      withTiming(-distance, step),
      withTiming(distance, step),
      withTiming(0, step),
    );
  }, [isReduced, offset, rejections]);

  const shake = useAnimatedStyle(() => ({ transform: [{ translateX: offset.value }] }));

  return (
    <Animated.View style={[styles.row, shake]}>
      {slots.map((slot) => {
        const digit = value[slot];
        const isActive = isFocused && status === 'idle' && slot === Math.min(value.length, LENGTH - 1);
        return (
          <View
            key={slot}
            style={[
              styles.box,
              isActive && styles.active,
              status === 'error' && styles.error,
              status === 'success' && styles.success,
            ]}
          >
            {digit ? (
              <Text variant="h3" tone={status === 'success' ? 'success' : 'ink'} align="center" tabular>
                {digit}
              </Text>
            ) : (
              isActive && <Caret isStill={isReduced} />
            )}
          </View>
        );
      })}
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, LENGTH))}
        editable={!isLocked}
        autoFocus
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        accessibilityLabel={`${LENGTH}-digit code, ${value.length} entered`}
        caretHidden
        selectionColor={colors.clear}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={styles.input}
      />
    </Animated.View>
  );
}

function Caret({ isStill }: { isStill: boolean }) {
  const lit = useSharedValue(1);

  useEffect(() => {
    if (isStill) return;
    lit.value = withRepeat(withTiming(0, motion.caret), -1, true, undefined, motion.caret.reduceMotion);
  }, [isStill, lit]);

  const blink = useAnimatedStyle(() => ({ opacity: lit.value }));
  return <Animated.View style={[styles.caret, blink]} />;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: space.s8, alignSelf: 'center' },
  box: {
    width: mark.otp.width,
    minHeight: mark.otp.height,
    borderRadius: radius.field,
    borderWidth: border.line,
    borderColor: colors.line,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: { borderWidth: border.focus, borderColor: colors.night },
  error: { borderColor: colors.danger },
  success: { borderColor: colors.success, backgroundColor: colors.successSoft },
  caret: { ...mark.caret, backgroundColor: colors.night },
  input: {
    ...cover,
    padding: 0,
    color: colors.clear,
    backgroundColor: colors.clear,
    fontFamily: type.body.fontFamily,
    fontSize: type.body.fontSize,
  },
});
