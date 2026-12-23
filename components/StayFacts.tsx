import { StyleSheet, View } from 'react-native';

import type { Booking } from '../data/types';
import { dateLong } from '../lib/format';
import { nightsBetween } from '../lib/mock-api';
import { count } from '../lib/rtl';
import { layout, space } from '../theme';
import { partyOf } from './BookingCard';
import { Card } from './Card';
import { Divider } from './Divider';
import { Skeleton } from './Skeleton';
import { Text, useEnlarged } from './Text';

type Props = {
  stay: Pick<Booking, 'start' | 'end' | 'adults' | 'children' | 'rooms'>;
  roomName: string;
  /** What the rate includes, when the price is not next to the card. */
  rate?: string;
};

/** Arrival, departure and room side by side, with the length of the stay under them. */
export function StayFacts({ stay, roomName, rate }: Props) {
  const isEnlarged = useEnlarged();
  const facts = [
    { label: 'Arrival', value: dateLong(stay.start) },
    { label: 'Departure', value: dateLong(stay.end) },
    { label: 'Room', value: roomName },
  ];
  const length = [count(nightsBetween(stay.start, stay.end), 'night'), partyOf(stay)];
  if (stay.rooms > 1) length.push(count(stay.rooms, 'room'));
  if (rate) length.push(rate);

  return (
    <Card isPadded>
      <View style={isEnlarged ? styles.stacked : styles.facts}>
        {facts.map((fact) => (
          <View key={fact.label} style={!isEnlarged && styles.fact} accessible accessibilityLabel={`${fact.label}: ${fact.value}`}>
            <Text variant="caption" tone="ink3">
              {fact.label}
            </Text>
            <Text variant="smStrong" tabular>
              {fact.value}
            </Text>
          </View>
        ))}
      </View>
      <View style={styles.rule}>
        <Divider />
      </View>
      <Text variant="caption" tone="ink2" tabular>
        {length.join(' · ')}
      </Text>
    </Card>
  );
}

export function StayFactsSkeleton() {
  const isEnlarged = useEnlarged();
  return (
    <Card isPadded>
      <View style={isEnlarged ? styles.stacked : styles.facts}>
        {[0, 1, 2].map((key) => (
          <View key={key} style={!isEnlarged && styles.fact}>
            <Skeleton line="caption" width={isEnlarged ? '20%' : '50%'} />
            <Skeleton line="smStrong" width={isEnlarged ? '60%' : '90%'} />
            {isEnlarged ? null : <Skeleton line="smStrong" width="60%" />}
          </View>
        ))}
      </View>
      <View style={styles.rule}>
        <Divider />
      </View>
      <Skeleton line="caption" width="50%" />
    </Card>
  );
}

const styles = StyleSheet.create({
  facts: { flexDirection: 'row', gap: space.s12 },
  fact: { flex: 1 },
  stacked: { gap: space.s8 },
  rule: { marginVertical: layout.listGap },
});
