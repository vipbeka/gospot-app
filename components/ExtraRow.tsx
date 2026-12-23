import { StyleSheet, View } from 'react-native';

import { restaurantById } from '../data/dining';
import { experienceById } from '../data/experiences';
import type { TripExtra } from '../data/types';
import { dateLong } from '../lib/format';
import { count } from '../lib/rtl';
import { layout, space } from '../theme';
import { Icon } from './Icon';
import { Text } from './Text';

/** A table or an experience that belongs to a trip, with its day and hour. */
export function ExtraRow({ extra }: { extra: TripExtra }) {
  const isTable = extra.kind === 'table';
  const item = isTable ? restaurantById(extra.itemId) : experienceById(extra.itemId);
  if (!item) return null;
  const day = dateLong(extra.date);
  const party = count(extra.party, 'person');

  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${isTable ? 'Table at' : 'Experience:'} ${item.name}, ${day}, ${extra.time}, ${party}`}
    >
      <Icon
        name={isTable ? 'restaurant-outline' : 'compass-outline'}
        label={isTable ? 'Table' : 'Experience'}
        tone="ink2"
      />
      <View style={styles.text}>
        <Text variant="smStrong">{item.name}</Text>
        <Text variant="caption" tone="ink2" tabular>
          {`${day} · ${extra.time} · ${party}`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: layout.hit, flexDirection: 'row', alignItems: 'center', gap: space.s12 },
  text: { flex: 1 },
});
