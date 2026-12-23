import { StyleSheet, View } from 'react-native';

import { rateLabels } from '../data/bookings';
import type { Day, RateId, RoomType } from '../data/types';
import { money } from '../lib/format';
import { colors, layout, mark, media, radius, space } from '../theme';
import { cancellationOf } from './Cancellation';
import { cardStyles } from './Card';
import { Divider } from './Divider';
import { Photo } from './Photo';
import { Pressable } from './Pressable';
import { Radio } from './Radio';
import { Skeleton } from './Skeleton';
import { Tag } from './Tag';
import { Text, useEnlarged } from './Text';

const rateIds: RateId[] = ['breakfast', 'roomOnly'];

type Props = {
  room: RoomType;
  start: Day;
  /** Shown on the photograph when few rooms are left. */
  scarcity?: string;
  selected: RateId | null;
  onSelect: (rateId: RateId) => void;
};

export function RoomCard({ room, start, scarcity, selected, onSelect }: Props) {
  return (
    <View style={cardStyles.surface}>
      <Photo source={room.photo} focus={room.focus} label={`Photo of the ${room.name.toLowerCase()}`} style={styles.photo}>
        {scarcity ? <Tag label={scarcity} surface="coral" style={styles.tag} /> : null}
      </Photo>
      <View style={cardStyles.body}>
        <Text variant="h3">{room.name}</Text>
        <Text variant="caption" tone="ink2">
          {room.specs.join(' · ')}
        </Text>
        <View style={styles.rule}>
          <Divider />
        </View>
        <View accessibilityRole="radiogroup" style={styles.rates}>
          {rateIds.map((rateId) => (
            <RateRow
              key={rateId}
              room={room}
              rateId={rateId}
              start={start}
              isSelected={selected === rateId}
              onPress={() => onSelect(rateId)}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

type RateProps = { room: RoomType; rateId: RateId; start: Day; isSelected: boolean; onPress: () => void };

function RateRow({ room, rateId, start, isSelected, onPress }: RateProps) {
  const isEnlarged = useEnlarged();
  const terms = cancellationOf(start, rateId);
  const saving = room.rates.breakfast - room.rates[rateId];
  const note = saving > 0 ? `${terms.text} · Saves ${money(saving)} per night` : terms.text;
  const price = money(room.rates[rateId]);
  const cost = (
    <Text variant="smStrong" tone={isSelected ? 'night' : 'ink'} tabular>
      {price}
    </Text>
  );

  return (
    <Pressable
      role="radio"
      label={`${room.name}, ${rateLabels[rateId]}, ${note}, ${price}`}
      state={{ checked: isSelected, selected: isSelected }}
      haptic="selection"
      isRepeatable
      onPress={onPress}
      style={[styles.rate, isSelected && styles.selected]}
    >
      <Radio isSelected={isSelected} />
      <View style={styles.fill}>
        <Text variant="bodyStrong">{rateLabels[rateId]}</Text>
        <Text variant="caption" tone={terms.isFree ? 'success' : 'ink3'} tabular>
          {note}
        </Text>
        {isEnlarged ? cost : null}
      </View>
      {isEnlarged ? null : cost}
    </Pressable>
  );
}

export function RoomCardSkeleton() {
  const isEnlarged = useEnlarged();
  const cost = <Skeleton line="smStrong" width={space.s64} />;
  return (
    <View style={cardStyles.surface}>
      <Skeleton radius={0} style={styles.photo} />
      <View style={cardStyles.body}>
        <Skeleton line="h3" width="55%" />
        <Skeleton line="caption" width="70%" />
        <View style={styles.rule}>
          <Divider />
        </View>
        <View style={styles.rates}>
          {rateIds.map((rateId) => (
            <View key={rateId} style={styles.rate}>
              <Skeleton width={mark.radio} height={mark.radio} radius={radius.chip} />
              <View style={styles.fill}>
                <Skeleton line="bodyStrong" width="50%" />
                <Skeleton line="caption" width="80%" />
                <Skeleton line="caption" width="60%" />
                {isEnlarged ? cost : null}
              </View>
              {isEnlarged ? null : cost}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  photo: { height: media.room },
  tag: { position: 'absolute', top: space.s12, start: space.s12 },
  rule: { marginTop: space.s12, marginBottom: space.s8 },
  rates: { gap: space.s4 },
  rate: {
    minHeight: layout.button,
    marginHorizontal: -space.s8,
    paddingHorizontal: space.s8,
    paddingVertical: space.s8,
    borderRadius: radius.button,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s12,
  },
  selected: { backgroundColor: colors.sandSoft },
  fill: { flex: 1 },
});
