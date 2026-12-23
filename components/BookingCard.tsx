import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated, { useSharedValue } from 'react-native-reanimated';

import { propertyById } from '../data/properties';
import type { Booking, TripExtra } from '../data/types';
import { dateRange } from '../lib/format';
import { isPast, nightsBetween } from '../lib/mock-api';
import { count, whole } from '../lib/rtl';
import { layout, media, space } from '../theme';
import { cardStyles } from './Card';
import { Divider } from './Divider';
import { ExtraRow } from './ExtraRow';
import { Photo } from './Photo';
import { Pressable, usePressStyle } from './Pressable';
import { Skeleton } from './Skeleton';
import { Tag } from './Tag';
import { Text } from './Text';
import { TextButton } from './TextButton';

export const partyOf = ({ adults, children }: Pick<Booking, 'adults' | 'children'>) =>
  children > 0 ? `${count(adults, 'adult')} · ${count(children, 'child')}` : count(adults, 'adult');

export const stayOf = (booking: Booking) =>
  `${dateRange(booking.start, booking.end)} · ${count(nightsBetween(booking.start, booking.end), 'night')} · ${partyOf(booking)}`;

type Props = {
  booking: Booking;
  /** Tables and experiences booked for this trip. */
  extras?: TripExtra[];
  /** The confirmation screen has its own button to the details. */
  hasAction?: boolean;
};

export function BookingCard({ booking, extras = [], hasAction = true }: Props) {
  const pressed = useSharedValue(0);
  const feedback = usePressStyle(pressed);
  const property = propertyById(booking.propertyId);
  if (!property) return null;

  const isOver = isPast(booking);
  const status = isOver ? 'Completed' : 'Confirmed';
  const open = () => router.push(`/booking/${encodeURIComponent(booking.ref)}`);

  return (
    <Animated.View style={[cardStyles.surface, feedback]}>
      <Pressable
        progress={pressed}
        label={`${property.name}, ${status}, ${stayOf(booking)}, booking ${booking.ref}`}
        hint="Opens the booking"
        onPress={open}
      >
        <Photo source={property.photos[0]} style={styles.photo}>
          <Tag label={status} surface={isOver ? 'sand' : 'success'} style={styles.status} />
        </Photo>
        <View style={[styles.main, !hasAction && styles.alone]}>
          <Text variant="h3">{property.name}</Text>
          <Text variant="caption" tone="ink2">
            {stayOf(booking)}
          </Text>
          <Text variant="caption" tone="ink3" tabular>
            {`Booking ${whole(booking.ref)}`}
          </Text>
        </View>
      </Pressable>
      {extras.length > 0 ? (
        <View style={styles.extras}>
          <Divider />
          {extras.map((extra) => (
            <ExtraRow key={extra.id} extra={extra} />
          ))}
        </View>
      ) : null}
      {hasAction ? (
        <TextButton
          label="View details"
          spoken={`View the booking at ${property.name}`}
          onPress={open}
          style={styles.action}
        />
      ) : null}
    </Animated.View>
  );
}

export function BookingCardSkeleton() {
  return (
    <View style={cardStyles.surface}>
      <Skeleton radius={0} style={styles.photo} />
      <View style={styles.main}>
        <Skeleton line="h3" width="30%" />
        <Skeleton line="caption" width="65%" />
        <Skeleton line="caption" width="45%" />
      </View>
      <View style={styles.actionBone}>
        <Skeleton line="smStrong" width="30%" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  photo: { height: media.booking },
  status: { position: 'absolute', top: space.s12, start: space.s12 },
  main: { paddingTop: layout.cardPadding, paddingHorizontal: layout.cardPadding },
  extras: { marginTop: layout.listGap, paddingHorizontal: layout.cardPadding, gap: space.s4 },
  alone: { paddingBottom: layout.cardPadding },
  action: { alignSelf: 'flex-start', paddingHorizontal: layout.cardPadding, marginBottom: space.s4 },
  actionBone: {
    minHeight: layout.hit,
    marginBottom: space.s4,
    paddingHorizontal: layout.cardPadding,
    justifyContent: 'center',
  },
});
