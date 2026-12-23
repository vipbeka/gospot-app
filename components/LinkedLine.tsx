import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { ColorName, TypeName } from '../theme';
import { Pressable } from './Pressable';
import { Text } from './Text';

export type LinePart = string | { label: string; onPress: () => void };

type Props = {
  parts: LinePart[];
  variant?: TypeName;
  tone?: ColorName;
  isCentered?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** One sentence with tappable phrases in it. Each phrase is its own target, so it can reach 44pt. */
export function LinkedLine({ parts, variant = 'caption', tone = 'ink3', isCentered = false, style }: Props) {
  return (
    <View style={[styles.line, isCentered && styles.centered, style]}>
      {parts.map((part) =>
        typeof part === 'string' ? (
          <Text key={part} variant={variant} tone={tone}>
            {part}
          </Text>
        ) : (
          <Pressable key={part.label} role="link" label={part.label} onPress={part.onPress}>
            <Text variant={variant} tone={tone} style={styles.link}>
              {part.label}
            </Text>
          </Pressable>
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  centered: { justifyContent: 'center' },
  link: { textDecorationLine: 'underline' },
});
