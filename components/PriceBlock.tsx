import { StyleSheet, View } from 'react-native';

import { money } from '../lib/format';
import { Text } from './Text';

type Props = {
  amount: number;
  original?: number;
  qualifier?: string;
};

export function PriceBlock({ amount, original, qualifier }: Props) {
  const spoken = [
    original === undefined ? null : `Was ${money(original)}`,
    `${original === undefined ? '' : 'now '}${money(amount)}`,
    qualifier,
  ];

  return (
    <View accessible accessibilityLabel={spoken.filter(Boolean).join(', ')}>
      {original === undefined ? null : (
        <Text variant="caption" tone="ink3" tabular style={styles.struck}>
          {money(original)}
        </Text>
      )}
      <Text variant="smStrong" tabular>
        {money(amount)}
      </Text>
      {qualifier ? (
        <Text variant="caption" tone="ink2">
          {qualifier}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  struck: { textDecorationLine: 'line-through' },
});
