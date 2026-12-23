import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AboutSheet } from '../../components/AboutSheet';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { FavouritesSheet } from '../../components/FavouritesSheet';
import { HelpSheet } from '../../components/HelpSheet';
import { ListRow } from '../../components/ListRow';
import { Monogram } from '../../components/Monogram';
import { RowGroup } from '../../components/RowGroup';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { SwitchRow } from '../../components/SwitchRow';
import { Tag } from '../../components/Tag';
import { Text } from '../../components/Text';
import { TextButton } from '../../components/TextButton';
import { paymentLabel } from '../../data/bookings';
import type { Preferences } from '../../data/types';
import { count, whole } from '../../lib/rtl';
import { displayName, isMember, saveQuietly, signOut, useStore } from '../../lib/storage';
import { layout, space } from '../../theme';

type Panel = 'favourites' | 'payment' | 'alerts' | 'help' | 'about';

export default function Account() {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [isLeaving, setLeaving] = useState(false);
  const favourites = useStore((state) => state.favourites.length);
  const close = () => setPanel(null);

  const leave = () => {
    setLeaving(false);
    signOut();
  };

  return (
    <Screen nav="none" isTab overlap={layout.section} masthead={<Header />}>
      <View style={styles.content}>
        <RowGroup>
          <ListRow icon="briefcase-outline" label="My bookings" onPress={() => router.navigate('/trips')} />
          <ListRow
            icon="heart-outline"
            label="Favourites"
            value={favourites > 0 ? count(favourites, 'stay') : undefined}
            onPress={() => setPanel('favourites')}
          />
          <ListRow
            icon="card-outline"
            label="Payment methods"
            value={paymentLabel('arrival')}
            onPress={() => setPanel('payment')}
          />
        </RowGroup>
        <RowGroup>
          <ListRow icon="notifications-outline" label="Notifications" onPress={() => setPanel('alerts')} />
          <ListRow icon="language-outline" label="Language" value="English" />
        </RowGroup>
        <RowGroup>
          <ListRow icon="help-circle-outline" label="Help and support" onPress={() => setPanel('help')} />
          <ListRow icon="information-circle-outline" label="About GoSpot" onPress={() => setPanel('about')} />
        </RowGroup>
        <TextButton
          label="Sign out"
          tone="danger"
          variant="bodyStrong"
          onPress={() => setLeaving(true)}
          style={styles.leave}
        />
      </View>

      <FavouritesSheet isOpen={panel === 'favourites'} onClose={close} />
      <PaymentSheet isOpen={panel === 'payment'} onClose={close} />
      <AlertSettings isOpen={panel === 'alerts'} onClose={close} />
      <HelpSheet isOpen={panel === 'help'} onClose={close} />
      <AboutSheet isOpen={panel === 'about'} onClose={close} />
      <ConfirmDialog
        isOpen={isLeaving}
        title="Sign out?"
        body="Everything saved on this device is deleted, including bookings and favourites, and you return to the first screen."
        confirmLabel="Sign out"
        dismissLabel="Stay signed in"
        onConfirm={leave}
        onDismiss={() => setLeaving(false)}
      />
    </Screen>
  );
}

function Header() {
  const isSignedIn = useStore(isMember);
  const name = useStore(displayName);
  const phone = useStore((state) => state.profile.phone);

  return (
    <View style={styles.header}>
      <Monogram name={name} size="small" />
      <View style={styles.fill}>
        <Text variant="h2" tone="onNight" accessibilityRole="header">
          {name || 'Guest'}
        </Text>
        <Text variant="caption" tone="onNight2" tabular>
          {isSignedIn ? whole(phone) : 'Sign in to keep your bookings here.'}
        </Text>
      </View>
      {isSignedIn ? (
        <TextButton
          label="Edit"
          spoken="Edit your details"
          tone="yellow"
          onPress={() => router.push({ pathname: '/profile', params: { edit: '1' } })}
        />
      ) : (
        <TextButton label="Sign in" tone="yellow" onPress={() => router.push('/phone')} />
      )}
    </View>
  );
}

type PanelProps = { isOpen: boolean; onClose: () => void };

function PaymentSheet({ isOpen, onClose }: PanelProps) {
  return (
    <Sheet isOpen={isOpen} onClose={onClose} title="Payment methods" detent="medium">
      <View style={styles.panel}>
        <RowGroup>
          <ListRow
            icon="cash-outline"
            label={paymentLabel('arrival')}
            end={<Tag label="Default" />}
          />
        </RowGroup>
        <Text variant="sm" tone="ink2" style={styles.note}>
          You pay at reception when you check in. To use a bank transfer or a mobile wallet, change the method while you
          confirm a booking.
        </Text>
      </View>
    </Sheet>
  );
}

function AlertSettings({ isOpen, onClose }: PanelProps) {
  const preferences = useStore((state) => state.preferences);
  const change = (patch: Partial<Preferences>) => saveQuietly({ preferences: { ...preferences, ...patch } });

  return (
    <Sheet isOpen={isOpen} onClose={onClose} title="Notifications" detent="medium">
      <View style={styles.panel}>
        <RowGroup>
          <SwitchRow
            label="Booking updates"
            note="When a booking is confirmed or a time changes"
            isOn={preferences.bookingUpdates}
            onChange={(bookingUpdates) => change({ bookingUpdates })}
          />
          <SwitchRow
            label="Offers and tips"
            note="Lower prices and ideas for your trip"
            isOn={preferences.offers}
            onChange={(offers) => change({ offers })}
          />
        </RowGroup>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: layout.gutter, gap: layout.listGap },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.s12 },
  fill: { flex: 1 },
  leave: { alignSelf: 'flex-start', marginTop: space.s12, paddingHorizontal: layout.cardPadding },
  panel: { paddingTop: space.s8, paddingHorizontal: layout.gutter },
  note: { marginTop: space.s12 },
});
