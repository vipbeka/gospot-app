import { StyleSheet, View } from 'react-native';
import Animated, { useSharedValue } from 'react-native-reanimated';

import { propertyById } from '../data/properties';
import type { Restaurant } from '../data/types';
import { money } from '../lib/format';
import { layout, mark, media, space } from '../theme';
import { cardStyles } from './Card';
import { hoursOf } from './DiningCard';
import { Photo } from './Photo';
import { Pressable, usePressStyle } from './Pressable';
import { RatingBadge } from './RatingBadge';
import { SecondaryButton, SecondaryButtonSkeleton } from './SecondaryButton';
import { Skeleton } from './Skeleton';
import { Text } from './Text';

export const bandOf = ({ band }: Restaurant) => `${money(band[0])}\u2060–\u2060${money(band[1], false)} per person`;

export const venueOf = (restaurant: Restaurant) => propertyById(restaurant.propertyId)?.name ?? '';

type Props = { restaurant: Restaurant; hasDistance: boolean; onPress: () => void; onBook: () => void };

export function RestaurantCard({ restaurant, hasDistance, onPress, onBook }: Props) {
  const pressed = useSharedValue(0);
  const feedback = usePressStyle(pressed);
  const distance = `${restaurant.walkMinutes}-minute walk`;

  return (
    <Animated.View style={[cardStyles.surface, feedback]}>
      <Pressable
        progress={pressed}
        label={`${restaurant.name}, ${venueOf(restaurant)}, ${restaurant.cuisine}, ${restaurant.opens} to ${restaurant.closes}, ${bandOf(restaurant)}, rated ${restaurant.score.toFixed(1)}${hasDistance ? `, ${distance}` : ''}`}
        onPress={onPress}
      >
        <Photo source={restaurant.photo} style={styles.photo} />
        <View style={styles.main}>
          <View style={styles.text}>
            <Text variant="h3">{restaurant.name}</Text>
            <Text variant="caption" tone="ink2">
              {`${venueOf(restaurant)} · ${restaurant.cuisine}`}
            </Text>
            <Text variant="caption" tone="ink2" tabular style={styles.facts}>
              {`${hoursOf(restaurant)} · ${bandOf(restaurant)}`}
            </Text>
            {hasDistance ? (
              <Text variant="caption" tone="ink2">
                {distance}
              </Text>
            ) : null}
          </View>
          <RatingBadge score={restaurant.score} />
        </View>
      </Pressable>
      <SecondaryButton
        label="Book a table"
        spoken={`Book a table at ${restaurant.name}`}
        onPress={onBook}
        style={styles.action}
      />
    </Animated.View>
  );
}

export function RestaurantCardSkeleton() {
  return (
    <View style={cardStyles.surface}>
      <Skeleton radius={0} style={styles.photo} />
      <View style={styles.main}>
        <View style={styles.text}>
          <Skeleton line="h3" width="55%" />
          <Skeleton line="caption" width="65%" />
          <Skeleton line="caption" width="80%" style={styles.facts} />
        </View>
        <Skeleton {...mark.badge} holds={['smStrong']} />
      </View>
      <SecondaryButtonSkeleton style={styles.action} />
    </View>
  );
}

const styles = StyleSheet.create({
  photo: { height: media.restaurant },
  main: {
    paddingTop: layout.cardPadding,
    paddingHorizontal: layout.cardPadding,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.s12,
  },
  text: { flex: 1 },
  facts: { marginTop: space.s4 },
  action: { margin: layout.cardPadding },
});
