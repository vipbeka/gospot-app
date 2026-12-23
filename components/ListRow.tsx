import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { IconName } from '../data/types';
import { layout, space } from '../theme';
import { Icon } from './Icon';
import { Pressable } from './Pressable';
import { Text, useEnlarged } from './Text';

type Props = {
  icon: IconName;
  label: string;
  value?: string;
  /** Left out for a row that only states a fact. */
  onPress?: () => void;
  end?: ReactNode;
};

export function ListRow({ icon, label, value, onPress, end }: Props) {
  const isStacked = useEnlarged();
  const content = (
    <>
      <Icon name={icon} label={label} tone="ink2" />
      <View style={[styles.facts, !isStacked && styles.line]}>
        <Text variant="body" style={!isStacked && styles.label}>
          {label}
        </Text>
        {value ? (
          <Text variant="caption" tone="ink3">
            {value}
          </Text>
        ) : null}
      </View>
      {end}
      {onPress ? <Icon name="chevron-forward-outline" label="Open" tone="ink3" /> : null}
    </>
  );

  if (!onPress) {
    return (
      <View style={styles.row} accessible={!end} accessibilityLabel={value ? `${label}, ${value}` : label}>
        {content}
      </View>
    );
  }
  return (
    <Pressable label={value ? `${label}, ${value}` : label} onPress={onPress} style={styles.row}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: layout.button,
    paddingVertical: space.s12,
    paddingHorizontal: layout.cardPadding,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s12,
  },
  facts: { flex: 1 },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.s12 },
  label: { flex: 1 },
});
