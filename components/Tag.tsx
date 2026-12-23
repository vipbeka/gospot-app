import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { IconName } from '../data/types';
import { colors, radius, space } from '../theme';
import { Icon } from './Icon';
import { Text } from './Text';

type Props = {
  label: string;
  surface?: 'yellow' | 'sea' | 'coral' | 'success' | 'sand';
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
};

const tones = { yellow: 'night', sea: 'night', coral: 'night', success: 'success', sand: 'ink2' } as const;

export function Tag({ label, surface = 'sand', icon, style }: Props) {
  return (
    <View style={[styles.tag, styles[surface], style]}>
      {icon ? <Icon name={icon} label={label} tone={tones[surface]} /> : null}
      <Text variant="caption" tone={tones[surface]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    paddingHorizontal: space.s12,
    paddingVertical: space.s4,
    borderRadius: radius.chip,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s4,
  },
  yellow: { backgroundColor: colors.yellow },
  sea: { backgroundColor: colors.sea },
  coral: { backgroundColor: colors.coral },
  success: { backgroundColor: colors.successSoft },
  sand: { backgroundColor: colors.sandDeep },
});
