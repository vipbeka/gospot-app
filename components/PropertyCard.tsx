import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated, { useSharedValue } from 'react-native-reanimated';

import { ratingWord } from '../data/properties';
import type { Property } from '../data/types';
import { money } from '../lib/format';
import { count } from '../lib/rtl';
import { toggleFavourite, useStore } from '../lib/storage';
import { layout, mark, media, space } from '../theme';
import { cardStyles } from './Card';
import { Divider } from './Divider';
import { IconButton } from './IconButton';
import { Photo } from './Photo';
import { PhotoFoot } from './PhotoFoot';
import { Pressable, usePressStyle } from './Pressable';
import { PriceBlock } from './PriceBlock';
import { RatingBadge } from './RatingBadge';
import { Skeleton } from './Skeleton';
import { Tag } from './Tag';
import { Text } from './Text';

const tagSurfaces = { 'Most booked': 'yellow', 'New on GoSpot': 'sea' } as const;

type Props = {
  property: Property;
  /** compact for home, full for results. */
  size?: 'compact' | 'full';
};

export function PropertyCard({ property, size = 'compact' }: Props) {
  const isFull = size === 'full';
  const isSaved = useStore((state) => state.favourites.includes(property.id));
  const pressed = useSharedValue(0);
  const feedback = usePressStyle(pressed);

  const place = `${property.area}, ${property.city} · ${count(property.stars, 'star')}`;
  const verdict = `${ratingWord(property.score)} · ${count(property.reviewCount, 'review')}`;

  return (
    <Animated.View style={feedback}>
      <Pressable
        progress={pressed}
        label={`${property.name}, ${place}, ${property.score.toFixed(1)} ${verdict}, ${money(property.from)} per night`}
        onPress={() => router.push(`/property/${property.id}`)}
        style={cardStyles.surface}
      >
        <Photo source={property.photos[0]} style={isFull ? styles.photoFull : styles.photo}>
          {isFull ? (
            <>
              <Tag label={property.tag} surface={tagSurfaces[property.tag]} style={styles.tag} />
              <PhotoFoot>
                <Text variant="caption" tone="onNight">
                  {`Only ${count(property.roomsLeft, 'room')} left at this price`}
                </Text>
              </PhotoFoot>
            </>
          ) : null}
        </Photo>
        <View style={cardStyles.body}>
          <Text variant="h3">{property.name}</Text>
          <Text variant="caption" tone="ink2">
            {place}
          </Text>
          <View style={styles.rating}>
            <RatingBadge score={property.score} />
            <Text variant="caption" tone="ink2" style={styles.verdict}>
              {verdict}
            </Text>
          </View>
          <Text variant="caption" tone="ink2">
            {property.highlights.join(' · ')}
          </Text>
          <View style={styles.rule}>
            <Divider />
          </View>
          <PriceBlock
            amount={property.from}
            original={isFull ? property.original : undefined}
            qualifier="per night · taxes included"
          />
        </View>
      </Pressable>
      <IconButton
        name="heart-outline"
        label={isSaved ? `Remove ${property.name} from favourites` : `Save ${property.name} to favourites`}
        surface={isSaved ? 'active' : 'floating'}
        haptic="light"
        state={{ selected: isSaved }}
        isRepeatable
        onPress={() => toggleFavourite(property.id)}
        style={styles.heart}
      />
    </Animated.View>
  );
}

/** The card's own outline, line for line. */
export function PropertyCardSkeleton({ size = 'compact' }: Pick<Props, 'size'>) {
  const isFull = size === 'full';
  return (
    <View style={cardStyles.surface}>
      <Skeleton radius={0} style={isFull ? styles.photoFull : styles.photo} />
      <View style={cardStyles.body}>
        <Skeleton line="h3" width="40%" />
        <Skeleton line="caption" width="55%" />
        <View style={styles.rating}>
          <Skeleton {...mark.badge} holds={['smStrong']} />
          <Skeleton line="caption" width="50%" style={styles.verdict} />
        </View>
        <Skeleton line="caption" width="70%" />
        <View style={styles.rule}>
          <Divider />
        </View>
        {isFull ? <Skeleton line="caption" width="20%" /> : null}
        <Skeleton line="smStrong" width="25%" />
        <Skeleton line="caption" width="40%" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  photo: { height: media.stay },
  photoFull: { height: media.stayFull },
  tag: { position: 'absolute', top: space.s12, start: space.s12 },
  rating: { marginTop: space.s12, marginBottom: space.s8, flexDirection: 'row', alignItems: 'center', gap: space.s8 },
  verdict: { flex: 1 },
  rule: { marginVertical: layout.listGap },
  heart: { position: 'absolute', top: space.s12, end: space.s12 },
});
