import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { propertyById } from '../data/properties';
import type { Booking } from '../data/types';
import { dateRange } from '../lib/format';
import { isPast } from '../lib/mock-api';
import { whole } from '../lib/rtl';
import { useStore, type State } from '../lib/storage';
import { layout, space } from '../theme';
import { Card } from './Card';
import { EmptyState } from './EmptyState';
import { Icon } from './Icon';
import { Pressable } from './Pressable';
import { Sheet } from './Sheet';
import { Text } from './Text';

const isConfirmation = (booking: Booking) => !isPast(booking);

/** Confirmed stays the guest has not looked at yet, when booking updates are switched on. */
export const hasUnreadAlerts = (state: State) =>
  state.preferences.bookingUpdates &&
  state.bookings.some((booking) => isConfirmation(booking) && !state.readAlerts.includes(booking.ref));

type Props = { isOpen: boolean; onClose: () => void };

export function AlertsSheet({ isOpen, onClose }: Props) {
  const bookings = useStore((state) => state.bookings);
  const isOn = useStore((state) => state.preferences.bookingUpdates);
  const alerts = isOn ? bookings.filter(isConfirmation) : [];

  const open = (ref: string) => {
    onClose();
    router.push(`/booking/${encodeURIComponent(ref)}`);
  };

  return (
    <Sheet isOpen={isOpen} onClose={onClose} title="Notifications" detent="medium">
      {alerts.length === 0 ? (
        <EmptyState
          icon="notifications-outline"
          iconLabel="Notifications"
          title="No new notifications"
          body="We write here when a booking is confirmed or a time changes."
          action="Close"
          onAction={onClose}
        />
      ) : (
        <View style={styles.list}>
          {alerts.map((booking) => {
            const title = `Your stay at ${propertyById(booking.propertyId)?.name} is confirmed`;
            return (
              <Card key={booking.ref}>
                <Pressable label={`${title}, booking ${booking.ref}`} onPress={() => open(booking.ref)} style={styles.row}>
                  <Icon name="checkmark-circle-outline" label="Confirmed" tone="success" />
                  <View style={styles.fill}>
                    <Text variant="bodyStrong">{title}</Text>
                    <Text variant="caption" tone="ink2" tabular>
                      {`${dateRange(booking.start, booking.end)} · ${whole(booking.ref)}`}
                    </Text>
                  </View>
                  <Icon name="chevron-forward-outline" label="Open" tone="ink3" />
                </Pressable>
              </Card>
            );
          })}
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: layout.gutter, paddingTop: space.s8, gap: layout.listGap },
  row: { padding: layout.cardPadding, flexDirection: 'row', alignItems: 'center', gap: space.s12 },
  fill: { flex: 1 },
});
