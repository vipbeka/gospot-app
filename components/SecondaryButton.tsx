import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { IconName } from '../data/types';
import { border, colors, layout, radius, space, type HapticName } from '../theme';
import { Icon } from './Icon';
import { Pressable } from './Pressable';
import { Skeleton } from './Skeleton';
import { Text } from './Text';

type Props = {
  label: string;
  /** What VoiceOver says when the label alone does not tell two buttons apart. */
  spoken?: string;
  onPress: () => void;
  icon?: IconName;
  tone?: 'ink' | 'danger' | 'success';
  size?: 'full' | 'compact';
  haptic?: HapticName;
  isBusy?: boolean;
  isDisabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function SecondaryButton({
  label,
  spoken = label,
  onPress,
  icon,
  tone = 'ink',
  size = 'full',
  haptic,
  isBusy = false,
  isDisabled = false,
  style,
}: Props) {
  return (
    <Pressable
      label={spoken}
      onPress={onPress}
      haptic={haptic}
      isDisabled={isBusy || isDisabled}
      state={{ busy: isBusy }}
      style={[styles.button, size === 'compact' && styles.compact, style]}
    >
      <View style={styles.content}>
        {isBusy && <ActivityIndicator size="small" color={colors[tone]} />}
        {icon && !isBusy && <Icon name={icon} label={label} tone={tone} />}
        <Text variant={size === 'compact' ? 'smStrong' : 'bodyStrong'} tone={isDisabled ? 'ink3' : tone} align="center">
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

export function SecondaryButtonSkeleton({ style }: Pick<Props, 'style'>) {
  return (
    <Skeleton
      width="auto"
      height={layout.buttonSm}
      holds={['bodyStrong']}
      around={(space.s8 + border.line) * 2}
      radius={radius.button}
      style={style}
    />
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: layout.buttonSm,
    paddingHorizontal: space.s20,
    paddingVertical: space.s8,
    borderRadius: radius.button,
    borderWidth: border.line,
    borderColor: colors.line,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compact: { minHeight: layout.hit, paddingHorizontal: space.s16 },
  content: { flexDirection: 'row', alignItems: 'center', gap: space.s8 },
});
