import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Appear } from '../../components/Appear';
import { BookingCard, BookingCardSkeleton } from '../../components/BookingCard';
import { Card } from '../../components/Card';
import { CrossFade } from '../../components/CrossFade';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { ExtraRow } from '../../components/ExtraRow';
import { Screen } from '../../components/Screen';
import { Segmented } from '../../components/Segmented';
import { Text } from '../../components/Text';
import type { Booking, TripExtra } from '../../data/types';
import { getTrips, isPast, useLoad } from '../../lib/mock-api';
import { useStore } from '../../lib/storage';
import { layout, space } from '../../theme';

type Tense = 'upcoming' | 'past';

const tenses: { id: Tense; label: string }[] = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
];

const byArrival = (a: Booking, b: Booking) => a.start.localeCompare(b.start);

const byTime = (a: TripExtra, b: TripExtra) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`);

export default function Trips() {
  const [tense, setTense] = useState<Tense>('upcoming');
  const bookings = useStore((state) => state.bookings);
  const extras = useStore((state) => state.extras);
  const { status, data: hasTrips, isRefreshing, reload, refresh } = useLoad(getTrips, 'trips');

  return (
    <Screen
      nav="none"
      isTab
      onRefresh={refresh}
      overlap={layout.chip / 2}
      masthead={
        <Text variant="h1" tone="onNight" accessibilityRole="header">
          My trips
        </Text>
      }
      contentStyle={styles.content}
    >
      <Segmented options={tenses} value={tense} onChange={setTense} />

      <View>
        {status === 'error' ? (
          <ErrorState onRetry={reload} />
        ) : status === 'loading' || isRefreshing ? (
          <View style={styles.list}>
            <BookingCardSkeleton />
            <BookingCardSkeleton />
          </View>
        ) : (
          <CrossFade token={tense}>
            <TripList
              tense={tense}
              bookings={hasTrips ? bookings : []}
              extras={hasTrips ? [...extras].sort(byTime) : []}
            />
          </CrossFade>
        )}
      </View>
    </Screen>
  );
}

function TripList({ tense, bookings, extras }: { tense: Tense; bookings: Booking[]; extras: TripExtra[] }) {
  const isUpcoming = tense === 'upcoming';
  const shown = bookings.filter((booking) => isPast(booking) !== isUpcoming).sort(byArrival);
  const waiting = isUpcoming ? extras.filter((extra) => extra.bookingRef === null) : [];

  return (
    <View style={styles.list}>
      {shown.length === 0 ? (
        <EmptyState
          icon="airplane-outline"
          iconLabel="Trips"
          title={isUpcoming ? 'No upcoming trips' : 'No past trips'}
          body={isUpcoming ? 'Book a stay and you will find it here.' : 'After your first stay, its details move here.'}
          action="Find a stay"
          onAction={() => router.push('/search')}
        />
      ) : (
        shown.map((booking, index) => (
          <Appear key={booking.ref} index={index}>
            <BookingCard booking={booking} extras={extras.filter((extra) => extra.bookingRef === booking.ref)} />
          </Appear>
        ))
      )}
      {waiting.length > 0 ? (
        <Card isPadded>
          <Text variant="h3" accessibilityRole="header">
            Tables and experiences
          </Text>
          <Text variant="caption" tone="ink2" style={styles.note}>
            They join your next booking.
          </Text>
          {waiting.map((extra) => (
            <ExtraRow key={extra.id} extra={extra} />
          ))}
        </Card>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: layout.gutter, gap: space.s16 },
  list: { gap: layout.listGap },
  note: { marginBottom: space.s8 },
});
