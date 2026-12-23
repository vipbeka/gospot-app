import { StyleSheet, View } from 'react-native';

import { layout, space } from '../theme';
import { Skeleton } from './Skeleton';
import { Text } from './Text';
import { TextButton } from './TextButton';

type Props = {
  title: string;
  action?: { label: string; spoken: string; onPress: () => void };
};

export function SectionHeader({ title, action }: Props) {
  return (
    <View style={styles.row}>
      <Text variant="h2" style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {action ? <TextButton label={action.label} spoken={action.spoken} onPress={action.onPress} /> : null}
    </View>
  );
}

export function SectionHeaderSkeleton() {
  return (
    <View style={styles.row}>
      <Skeleton line="h2" width="50%" style={styles.title} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: layout.hit,
    marginBottom: space.s8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s12,
  },
  title: { flex: 1 },
});
