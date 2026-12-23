import { StyleSheet, View } from 'react-native';

import type { IconName } from '../data/types';
import { layout, space, type ColorName } from '../theme';
import { Icon } from './Icon';
import { SecondaryButton } from './SecondaryButton';
import { Text } from './Text';

type Props = {
  icon: IconName;
  iconLabel: string;
  title: string;
  body: string;
  action: string;
  onAction: () => void;
  tone?: ColorName;
};

export function EmptyState({ icon, iconLabel, title, body, action, onAction, tone = 'ink3' }: Props) {
  return (
    <View style={styles.box}>
      <Icon name={icon} label={iconLabel} tone={tone} size="state" />
      <Text variant="h3" align="center" style={styles.title}>
        {title}
      </Text>
      <Text variant="sm" tone="ink2" align="center" style={styles.body}>
        {body}
      </Text>
      <SecondaryButton label={action} onPress={onAction} style={styles.action} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingVertical: space.s48, paddingHorizontal: layout.gutter + space.s20, alignItems: 'center' },
  title: { marginTop: space.s16 },
  body: { marginTop: space.s4 },
  action: { marginTop: space.s20 },
});
