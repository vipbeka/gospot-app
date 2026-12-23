import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { colors, cover, layout, radius, space } from '../theme';
import { Pressable, usePressStyle } from './Pressable';
import { Text } from './Text';

type Props = {
  label: string;
  onPress: () => void;
  isBusy?: boolean;
  busyLabel?: string;
  isDisabled?: boolean;
  /** Runs when the button is pressed while disabled, to explain what is missing. */
  onBlockedPress?: () => void;
  size?: 'full' | 'bar';
  /** On a photograph, where night would disappear, the button is yellow. */
  isOnPhoto?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function PrimaryButton({
  label,
  onPress,
  isBusy = false,
  busyLabel,
  isDisabled = false,
  onBlockedPress,
  size = 'full',
  isOnPhoto = false,
  style,
}: Props) {
  const pressed = useSharedValue(0);
  const scale = usePressStyle(pressed);
  const dim = useAnimatedStyle(() => ({ opacity: pressed.value }));
  const isInert = isBusy || (isDisabled && !onBlockedPress);
  const tone = isDisabled ? 'ink3' : isOnPhoto ? 'night' : 'onNight';

  return (
    <Animated.View style={[scale, style]}>
      <Pressable
        label={isBusy && busyLabel ? busyLabel : label}
        state={{ disabled: isDisabled || isBusy, busy: isBusy }}
        isDisabled={isInert}
        progress={pressed}
        onPress={isDisabled ? onBlockedPress : onPress}
        style={[styles.button, size === 'bar' && styles.bar, isOnPhoto && styles.onPhoto, isDisabled && styles.disabled]}
      >
        {!isDisabled && !isOnPhoto && <Animated.View style={[cover, styles.dim, dim]} />}
        <View style={styles.content}>
          {isBusy && <ActivityIndicator size="small" color={colors[tone]} />}
          {(!isBusy || busyLabel) && (
            <Text variant="bodyStrong" tone={tone} align="center" tabular>
              {isBusy ? busyLabel : label}
            </Text>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: layout.button,
    paddingHorizontal: space.s20,
    paddingVertical: space.s12,
    borderRadius: radius.button,
    backgroundColor: colors.night,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  bar: { minHeight: layout.buttonInBar, paddingHorizontal: space.s12 },
  onPhoto: { backgroundColor: colors.yellow },
  disabled: { backgroundColor: colors.sandDeep },
  dim: { backgroundColor: colors.nightDim },
  content: { flexDirection: 'row', alignItems: 'center', gap: space.s8 },
});
