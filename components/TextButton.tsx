import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { layout, type ColorName, type TypeName } from '../theme';
import { Pressable, type PressableProps } from './Pressable';
import { Text } from './Text';

type Props = Pick<PressableProps, 'onPress' | 'haptic' | 'hint' | 'isDisabled'> & {
  label: string;
  /** Spoken label when the visible one is too short to stand alone. */
  spoken?: string;
  tone?: ColorName;
  variant?: TypeName;
  style?: StyleProp<ViewStyle>;
};

export function TextButton({ label, spoken, tone = 'night', variant = 'smStrong', style, ...rest }: Props) {
  return (
    <Pressable label={spoken ?? label} style={[styles.box, style]} {...rest}>
      <Text variant={variant} tone={tone} align="center">
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: { minHeight: layout.hit, justifyContent: 'center' },
});
