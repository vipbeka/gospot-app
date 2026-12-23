import { StyleSheet, View } from 'react-native';

import type { IconName } from '../data/types';
import { colors, layout, radius, space } from '../theme';
import { Icon } from './Icon';
import { Pressable } from './Pressable';
import { Text } from './Text';

type Props = {
  label: string;
  onPress: () => void;
  isActive?: boolean;
  icon?: IconName;
  badge?: number;
};

export function FilterChip({ label, onPress, isActive = false, icon, badge = 0 }: Props) {
  const tone = isActive ? 'onNight' : 'ink';

  return (
    <Pressable
      label={badge > 0 ? `${label}, ${badge} active` : label}
      state={{ selected: isActive }}
      haptic="selection"
      isRepeatable
      onPress={onPress}
      style={[styles.chip, isActive && styles.active]}
    >
      {icon ? <Icon name={icon} label={label} tone={tone} /> : null}
      <Text variant="sm" tone={tone} align="center">
        {label}
      </Text>
      {badge > 0 ? (
        <View style={styles.badge}>
          <Text variant="overline" tone="night" align="center" tabular>
            {badge}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: layout.chip,
    paddingHorizontal: space.s16,
    borderRadius: radius.chip,
    backgroundColor: colors.sandDeep,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.s8,
  },
  active: { backgroundColor: colors.night },
  badge: {
    minWidth: space.s20,
    minHeight: space.s20,
    paddingHorizontal: space.s4,
    borderRadius: radius.chip,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
