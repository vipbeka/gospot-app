import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { border, colors, layout, radius } from '../theme';

type Props = { children: ReactNode; isPadded?: boolean; style?: StyleProp<ViewStyle> };

export function Card({ children, isPadded = false, style }: Props) {
  return <View style={[cardStyles.surface, isPadded && cardStyles.padded, style]}>{children}</View>;
}

/** The card surface on its own, for cards whose outer view is a pressable. */
export const cardStyles = StyleSheet.create({
  surface: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: border.line,
    borderColor: colors.line,
    overflow: 'hidden',
  },
  padded: { padding: layout.cardPadding },
  body: { padding: layout.cardPadding },
});
