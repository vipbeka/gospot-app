import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { border, colors, layout, mark, radius, space } from '../theme';
import { Pressable } from './Pressable';
import { Text } from './Text';

export function Radio({ isSelected }: { isSelected: boolean }) {
  return (
    <View style={[styles.ring, isSelected && styles.ringOn]}>{isSelected ? <View style={styles.dot} /> : null}</View>
  );
}

type Props = {
  label: string;
  note?: string;
  isSelected: boolean;
  onPress: () => void;
  start?: ReactNode;
  end?: ReactNode;
  /** Lines the row up with the screen gutter when no card surrounds it. */
  isInSheet?: boolean;
};

export function RadioRow({ label, note, isSelected, onPress, start, end, isInSheet = false }: Props) {
  return (
    <Pressable
      role="radio"
      label={note ? `${label}, ${note}` : label}
      state={{ checked: isSelected, selected: isSelected }}
      haptic="selection"
      onPress={onPress}
      style={[styles.row, isInSheet && styles.inSheet]}
    >
      <Radio isSelected={isSelected} />
      {start}
      <View style={styles.text}>
        <Text variant={isSelected ? 'bodyStrong' : 'body'}>{label}</Text>
        {note ? (
          <Text variant="caption" tone="ink2">
            {note}
          </Text>
        ) : null}
      </View>
      {end}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ring: {
    width: mark.radio,
    height: mark.radio,
    borderRadius: radius.chip,
    borderWidth: border.focus,
    borderColor: colors.ink3,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringOn: { borderColor: colors.night },
  dot: { width: mark.radioDot, height: mark.radioDot, borderRadius: radius.chip, backgroundColor: colors.night },
  row: {
    minHeight: layout.button,
    paddingVertical: space.s12,
    paddingHorizontal: layout.cardPadding,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s12,
  },
  inSheet: { paddingHorizontal: layout.gutter },
  text: { flex: 1 },
});
