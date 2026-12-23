import { StyleSheet, View } from 'react-native';

import type { Booking } from '../data/types';
import { money } from '../lib/format';
import { nightsBetween, quote, TAX_PERCENT } from '../lib/mock-api';
import { count } from '../lib/rtl';
import { border, colors, layout, radius, space } from '../theme';
import { Divider } from './Divider';
import { Skeleton } from './Skeleton';
import { Text } from './Text';

type Props = Pick<Booking, 'nightly' | 'start' | 'end' | 'rooms'>;

export function PriceSummary({ nightly, start, end, rooms }: Props) {
  const nights = nightsBetween(start, end);
  const { subtotal, tax, total } = quote(nightly, nights, rooms);
  const perRoom = `${count(nights, 'night')} × ${money(nightly)}`;

  return (
    <View style={styles.box}>
      <Line label={rooms > 1 ? `${perRoom} × ${count(rooms, 'room')}` : perRoom} amount={subtotal} />
      <Line label={`Taxes and service ${TAX_PERCENT}%`} amount={tax} />
      <Divider isOnSand />
      <Line label="Total" amount={total} isTotal />
    </View>
  );
}

function Line({ label, amount, isTotal = false }: { label: string; amount: number; isTotal?: boolean }) {
  const variant = isTotal ? 'bodyStrong' : 'sm';
  return (
    <View style={styles.line} accessible accessibilityLabel={`${label}: ${money(amount)}`}>
      <Text variant={variant} tabular style={styles.label}>
        {label}
      </Text>
      <Text variant={variant} tabular align="end">
        {money(amount)}
      </Text>
    </View>
  );
}

export const PriceSummarySkeleton = () => (
  <Skeleton
    holds={['sm', 'sm', 'bodyStrong']}
    around={layout.cardPadding * 2 + border.line + space.s12 * 3}
    radius={radius.card}
  />
);

const styles = StyleSheet.create({
  box: {
    padding: layout.cardPadding,
    borderRadius: radius.card,
    backgroundColor: colors.sandDeep,
    gap: space.s12,
  },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.s12 },
  label: { flex: 1 },
});
