import { StyleSheet, View } from 'react-native';

import { border, colors, space } from '../theme';

type Props = { isInset?: boolean; isOnSand?: boolean };

export function Divider({ isInset = false, isOnSand = false }: Props) {
  return <View style={[styles.line, isInset && styles.inset, isOnSand && styles.onSand]} />;
}

const styles = StyleSheet.create({
  line: { height: border.line, backgroundColor: colors.line },
  inset: { marginStart: space.s16 },
  onSand: { backgroundColor: colors.lineDeep },
});
