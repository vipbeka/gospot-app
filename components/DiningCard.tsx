import { StyleSheet, View } from 'react-native';

import type { Restaurant } from '../data/types';
import { layout, mark, media, space } from '../theme';
import { cardStyles } from './Card';
import { Photo } from './Photo';
import { Pressable } from './Pressable';
import { RatingBadge } from './RatingBadge';
import { Skeleton } from './Skeleton';
import { Text } from './Text';
import { TextButton } from './TextButton';

/** Word joiners keep a line break out of the middle of the hours. */
export const hoursOf = (restaurant: Restaurant) => `${restaurant.opens}\u2060–\u2060${restaurant.closes}`;

const spokenOf = ({ name, cuisine, opens, closes, score }: Restaurant) =>
  `${name}, ${cuisine}, ${opens} to ${closes}, rated ${score.toFixed(1)}`;

type Props = { restaurant: Restaurant; onPress: () => void };

/** For the horizontal row on the home screen. */
export function DiningCard({ restaurant, onPress }: Props) {
  return (
    <Pressable
      label={spokenOf(restaurant)}
      onPress={onPress}
      style={[cardStyles.surface, styles.card]}
    >
      <Photo source={restaurant.photo} style={styles.photo} />
      <View style={[cardStyles.body, styles.line]}>
        <View style={styles.text}>
          <Text variant="h3" numberOfLines={2}>
            {restaurant.name}
          </Text>
          <Text variant="caption" tone="ink2">
            {restaurant.cuisine}
          </Text>
          <Text variant="caption" tone="ink2" tabular>
            {hoursOf(restaurant)}
          </Text>
        </View>
        <RatingBadge score={restaurant.score} />
      </View>
    </Pressable>
  );
}

export function DiningCardSkeleton() {
  return (
    <View style={[cardStyles.surface, styles.card]}>
      <Skeleton radius={0} style={styles.photo} />
      <View style={[cardStyles.body, styles.line]}>
        <View style={styles.text}>
          <Skeleton line="h3" width="75%" />
          <Skeleton line="caption" width="55%" />
          <Skeleton line="caption" width="45%" />
        </View>
        <Skeleton {...mark.badge} holds={['smStrong']} />
      </View>
    </View>
  );
}

/** For the list inside a property: details open on one side, the table on the other. */
export function DiningRow({ restaurant, onPress, onBook }: Props & { onBook: () => void }) {
  return (
    <View style={cardStyles.surface}>
      <Pressable label={spokenOf(restaurant)} onPress={onPress} style={styles.row}>
        <Photo source={restaurant.photo} style={styles.thumb} />
        <View style={styles.rowText}>
          <View style={styles.line}>
            <Text variant="h3" numberOfLines={2} style={styles.text}>
              {restaurant.name}
            </Text>
            <RatingBadge score={restaurant.score} />
          </View>
          <Text variant="caption" tone="ink2" tabular>
            {`${restaurant.cuisine} · ${hoursOf(restaurant)}`}
          </Text>
        </View>
      </Pressable>
      <TextButton
        label="Book a table"
        spoken={`Book a table at ${restaurant.name}`}
        onPress={onBook}
        style={styles.book}
      />
    </View>
  );
}

export function DiningRowSkeleton() {
  return (
    <View style={[cardStyles.surface, styles.row]}>
      <Skeleton radius={0} style={styles.thumb} />
      <View style={styles.rowText}>
        <View style={styles.line}>
          <Skeleton line="h3" width="60%" style={styles.text} />
          <Skeleton {...mark.badge} holds={['smStrong']} />
        </View>
        <Skeleton line="caption" width="75%" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { width: layout.wideCard },
  photo: { height: media.dining },
  line: { flexDirection: 'row', alignItems: 'flex-start', gap: space.s8 },
  text: { flex: 1 },
  row: { minHeight: media.row, flexDirection: 'row' },
  thumb: { width: layout.thumb, minHeight: layout.thumb },
  rowText: { flex: 1, paddingTop: space.s8, paddingBottom: space.s32, paddingHorizontal: space.s12 },
  book: { position: 'absolute', bottom: 0, end: 0, paddingHorizontal: space.s12 },
});
