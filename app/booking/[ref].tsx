import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Appear } from '../../components/Appear';
import { cancellationOf, CancellationPolicy } from '../../components/Cancellation';
import { Card } from '../../components/Card';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Divider } from '../../components/Divider';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { ExtraRow } from '../../components/ExtraRow';
import { Photo } from '../../components/Photo';
import { PriceSummary, PriceSummarySkeleton } from '../../components/PriceSummary';
import { Screen } from '../../components/Screen';
import { useRetained } from '../../components/Sheet';
import { Skeleton } from '../../components/Skeleton';
import { StayFacts, StayFactsSkeleton } from '../../components/StayFacts';
import { Tag } from '../../components/Tag';
import { Text } from '../../components/Text';
import { TextButton } from '../../components/TextButton';
import { showToast } from '../../components/Toast';
import { paymentLabel, rateLabels } from '../../data/bookings';
import { propertyById } from '../../data/properties';
import type { Booking, Property, TripExtra } from '../../data/types';
import { dateRange, money } from '../../lib/format';
import { cancelBooking, getBooking, hoursToCancel, isPast, nightsBetween, quote, useLoad } from '../../lib/mock-api';
import { count, whole } from '../../lib/rtl';
import { useStore } from '../../lib/storage';
import { layout, media, radius, space } from '../../theme';

export default function BookingPage() {
  const { ref } = useLocalSearchParams<{ ref: string }>();
  const { status, data: isFound, reload } = useLoad(() => getBooking(ref), ref);
  const booking = useStore((state) => state.bookings.find((item) => item.ref === ref));
  const extras = useStore((state) => state.extras);
  const trip = useMemo(
    () => (booking ? { booking, extras: extras.filter((extra) => extra.bookingRef === ref) } : null),
    [booking, extras, ref],
  );
  /* A cancelled trip stays readable while its screen slides away. */
  const { item: shown } = useRetained(trip);
  const property = shown ? propertyById(shown.booking.propertyId) : undefined;

  return (
    <Screen title="Booking details" contentStyle={styles.content}>
      {status === 'error' ? (
        <ErrorState onRetry={reload} />
      ) : status === 'loading' ? (
        <BookingSkeleton />
      ) : isFound && shown && property ? (
        <Details {...shown} property={property} />
      ) : (
        <EmptyState
          icon="document-text-outline"
          iconLabel="Booking"
          title="No booking with this number"
          body="It may have been cancelled. Check your trips."
          action="My trips"
          onAction={() => router.dismissTo('/trips')}
        />
      )}
    </Screen>
  );
}

type DetailsProps = { booking: Booking; extras: TripExtra[]; property: Property };

function Details({ booking, extras, property }: DetailsProps) {
  const [isAsking, setAsking] = useState(false);
  const [isBusy, setBusy] = useState(false);
  const room = property.rooms.find((item) => item.id === booking.roomId);
  const isOver = isPast(booking);
  const { guest } = booking;

  const cancel = async () => {
    setBusy(true);
    try {
      await cancelBooking(booking.ref);
      router.dismissTo('/trips');
      showToast('Booking cancelled');
    } catch {
      setBusy(false);
      showToast('The booking was not cancelled. Try again.');
    }
    setAsking(false);
  };

  return (
    <Appear index={0} style={styles.sections}>
      <View>
        <Photo source={property.photos[0]} label={`Photo of ${property.name}`} style={styles.photo}>
          <Tag
            label={isOver ? 'Completed' : 'Confirmed'}
            surface={isOver ? 'sand' : 'success'}
            style={styles.status}
          />
        </Photo>
        <Text variant="h2" accessibilityRole="header" style={styles.name}>
          {property.name}
        </Text>
        <Text variant="caption" tone="ink2">
          {`${property.area}, ${property.city} · ${count(property.stars, 'star')}`}
        </Text>
        <Text variant="caption" tone="ink3" tabular>
          {`Booking ${whole(booking.ref)}`}
        </Text>
      </View>

      <StayFacts stay={booking} roomName={room?.shortName ?? ''} rate={rateLabels[booking.rateId]} />

      {extras.length > 0 ? (
        <Section title="In this trip">
          <Card isPadded>
            {extras.map((extra, index) => (
              <View key={extra.id}>
                {index > 0 ? (
                  <View style={styles.rule}>
                    <Divider />
                  </View>
                ) : null}
                <ExtraRow extra={extra} />
              </View>
            ))}
          </Card>
        </Section>
      ) : null}

      <Section title="Price summary">
        <PriceSummary {...booking} />
        <Text variant="caption" tone="ink2" style={styles.payment}>
          {paymentLabel(booking.payment)}
        </Text>
      </Section>

      <Section title="Guest details">
        <Card isPadded>
          <GuestLine label="Name" value={guest.name} />
          {guest.email ? <GuestLine label="Email" value={guest.email} /> : null}
          <GuestLine label="Phone number" value={whole(guest.phone)} />
          {guest.note ? <GuestLine label="Notes for the hotel" value={guest.note} /> : null}
        </Card>
      </Section>

      {isOver ? null : (
        <Section title="Cancellation policy">
          <CancellationPolicy start={booking.start} rateId={booking.rateId} />
          {cancellationOf(booking.start, booking.rateId).isFree ? (
            <Text variant="sm" tone="success" tabular style={styles.remaining}>
              {`${timeLeft(hoursToCancel(booking.start))} left to cancel for free`}
            </Text>
          ) : null}
          <TextButton label="Cancel booking" tone="danger" onPress={() => setAsking(true)} style={styles.cancel} />
        </Section>
      )}

      <ConfirmDialog
        isOpen={isAsking}
        title="Cancel this booking?"
        body={consequencesOf(booking, property, extras.length > 0)}
        confirmLabel="Cancel booking"
        dismissLabel="Keep booking"
        isBusy={isBusy}
        onConfirm={cancel}
        onDismiss={() => setAsking(false)}
      />
    </Appear>
  );
}

function timeLeft(hours: number) {
  const days = Math.floor(hours / 24);
  const rest = hours % 24;
  if (days === 0) return count(rest, 'hour');
  return rest === 0 ? count(days, 'day') : `${count(days, 'day')} and ${count(rest, 'hour')}`;
}

/** Everything the guest gives up by cancelling now, in the order it matters. */
function consequencesOf(booking: Booking, property: Property, hasExtras: boolean) {
  const { subtotal, total } = quote(booking.nightly, nightsBetween(booking.start, booking.end), booking.rooms);
  const firstNight = subtotal / nightsBetween(booking.start, booking.end);
  const cost = cancellationOf(booking.start, booking.rateId).isFree
    ? 'Nothing will be charged.'
    : booking.rateId === 'roomOnly'
      ? `This rate is non-refundable, so the full amount is charged: ${money(total)}.`
      : `The first night is charged: ${money(firstNight)}.`;
  return [
    `Your stay at ${property.name}, ${dateRange(booking.start, booking.end)}, will be cancelled.`,
    hasExtras ? 'The tables and experiences added to it are cancelled too.' : null,
    cost,
    'A cancelled booking cannot be restored.',
  ]
    .filter(Boolean)
    .join(' ');
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View>
      <Text variant="h3" accessibilityRole="header" style={styles.sectionTitle}>
        {title}
      </Text>
      {children}
    </View>
  );
}

function GuestLine({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.guest} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text variant="caption" tone="ink3">
        {label}
      </Text>
      <Text variant="body" tabular>
        {value}
      </Text>
    </View>
  );
}

function BookingSkeleton() {
  return (
    <View style={styles.sections}>
      <View>
        <Skeleton radius={radius.card} style={styles.photo} />
        <Skeleton line="h2" width="40%" style={styles.name} />
        <Skeleton line="caption" width="50%" />
        <Skeleton line="caption" width="45%" />
      </View>
      <StayFactsSkeleton />
      <View>
        <Skeleton line="h3" width="30%" style={styles.sectionTitle} />
        <PriceSummarySkeleton />
        <Skeleton line="caption" width="30%" style={styles.payment} />
      </View>
      <View>
        <Skeleton line="h3" width="30%" style={styles.sectionTitle} />
        <Card isPadded>
          {[0, 1, 2].map((key) => (
            <View key={key} style={styles.guest}>
              <Skeleton line="caption" width="20%" />
              <Skeleton line="body" width="50%" />
            </View>
          ))}
        </Card>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: space.s8, paddingHorizontal: layout.gutter },
  sections: { gap: space.s24 },
  photo: { height: media.stay, borderRadius: radius.card },
  status: { position: 'absolute', top: space.s12, start: space.s12 },
  name: { marginTop: space.s16 },
  sectionTitle: { marginBottom: space.s8 },
  payment: { marginTop: space.s8 },
  guest: { paddingVertical: space.s4 },
  rule: { marginVertical: space.s8 },
  remaining: { marginTop: space.s4 },
  cancel: { alignSelf: 'flex-start', marginTop: space.s8 },
});
