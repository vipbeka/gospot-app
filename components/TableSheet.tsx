import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { tableSlots } from '../data/dining';
import type { Restaurant } from '../data/types';
import { money } from '../lib/format';
import { addExtra, bookableDays, firstBookableDay, takenSlots } from '../lib/mock-api';
import { border, colors, haptics, layout, media, radius, space } from '../theme';
import { Banner } from './Banner';
import { DateChips } from './DateChips';
import { hoursOf } from './DiningCard';
import { Divider } from './Divider';
import { Field } from './Field';
import { Icon } from './Icon';
import { Photo } from './Photo';
import { Pressable } from './Pressable';
import { PrimaryButton } from './PrimaryButton';
import { RatingBadge } from './RatingBadge';
import { bandOf, venueOf } from './RestaurantCard';
import { Sheet, useRetained } from './Sheet';
import { Stepper } from './Stepper';
import { Text } from './Text';
import { showToast } from './Toast';

type Props = {
  restaurant: Restaurant | null;
  /** details: the restaurant first, then the form · form: straight to the table. */
  view: 'details' | 'form';
  onClose: () => void;
};

export function TableSheet({ restaurant, view, onClose }: Props) {
  const { item, release } = useRetained(restaurant);
  if (!item) return null;
  return (
    <TableBooking key={item.id} restaurant={item} view={view} isOpen={restaurant !== null} onClose={onClose} onClosed={release} />
  );
}

type BookingProps = {
  restaurant: Restaurant;
  view: Props['view'];
  isOpen: boolean;
  onClose: () => void;
  onClosed: () => void;
};

function TableBooking({ restaurant, view, isOpen, onClose, onClosed }: BookingProps) {
  const [date, setDate] = useState(() => firstBookableDay(restaurant.propertyId));
  const [time, setTime] = useState<string | null>(null);
  const [party, setParty] = useState(2);
  const [note, setNote] = useState('');
  const [isBusy, setBusy] = useState(false);
  const [hasFailed, setFailed] = useState(false);
  const taken = takenSlots(restaurant.id, date);

  const confirm = async () => {
    if (!time) return;
    setBusy(true);
    setFailed(false);
    try {
      await addExtra(
        { kind: 'table', itemId: restaurant.id, date, time, party, note: note.trim() },
        restaurant.propertyId,
      );
      haptics.success();
      onClose();
      showToast('Table requested. We will confirm it within minutes');
    } catch {
      setBusy(false);
      setFailed(true);
    }
  };

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      onClosed={onClosed}
      isLocked={isBusy}
      title={view === 'details' ? 'Restaurant' : 'Book a table'}
      footer={
        <View style={styles.footer}>
          {hasFailed ? <Banner text="The table was not requested. Try again." /> : null}
          <PrimaryButton
            label={time ? 'Confirm table' : 'Choose a time'}
            onPress={confirm}
            isBusy={isBusy}
            busyLabel="Confirming…"
            isDisabled={!time}
            size="bar"
          />
        </View>
      }
    >
      {view === 'details' ? <Details restaurant={restaurant} /> : <Heading restaurant={restaurant} />}

      <Text variant="h3" style={styles.label}>
        Date
      </Text>
      <DateChips
        days={bookableDays()}
        value={date}
        onChange={(day) => {
          setDate(day);
          if (time && takenSlots(restaurant.id, day).includes(time)) setTime(null);
        }}
      />

      <Text variant="h3" style={styles.label}>
        Time
      </Text>
      <View style={styles.slots}>
        {tableSlots.map((slot) => {
          const isTaken = taken.includes(slot);
          const isSelected = slot === time;
          return (
            <Pressable
              key={slot}
              label={isTaken ? `${slot}, taken` : slot}
              state={{ selected: isSelected }}
              haptic="selection"
              isDisabled={isTaken}
              onPress={() => setTime(slot)}
              style={[styles.slot, isTaken && styles.taken, isSelected && styles.selected]}
            >
              <Text
                variant="bodyStrong"
                tone={isTaken ? 'ink3' : isSelected ? 'onNight' : 'ink'}
                align="center"
                tabular
              >
                {slot}
              </Text>
              {isTaken ? (
                <Text variant="caption" tone="ink3" align="center">
                  Taken
                </Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      <View style={styles.gutter}>
        <Stepper label="People" value={party} min={1} max={8} onChange={setParty} />
        <Field
          label="Note for the restaurant (optional)"
          value={note}
          onChangeText={setNote}
          limit={200}
          isMultiline
          style={styles.note}
        />
      </View>
    </Sheet>
  );
}

function Heading({ restaurant }: { restaurant: Restaurant }) {
  return (
    <View style={[styles.gutter, styles.heading]}>
      <View style={styles.fill}>
        <Text variant="h3">{restaurant.name}</Text>
        <Text variant="caption" tone="ink2" tabular>
          {`${venueOf(restaurant)} · ${hoursOf(restaurant)}`}
        </Text>
      </View>
      <RatingBadge score={restaurant.score} />
    </View>
  );
}

function Details({ restaurant }: { restaurant: Restaurant }) {
  return (
    <View style={styles.gutter}>
      <Photo source={restaurant.photo} label={`Photo of ${restaurant.name}`} style={styles.photo} />
      <View style={[styles.heading, styles.name]}>
        <View style={styles.fill}>
          <Text variant="h2">{restaurant.name}</Text>
          <Text variant="caption" tone="ink2">
            {`${venueOf(restaurant)} · ${restaurant.cuisine}`}
          </Text>
        </View>
        <RatingBadge score={restaurant.score} />
      </View>
      <Text variant="sm" tone="ink2" style={styles.description}>
        {restaurant.description}
      </Text>
      <View style={styles.hours}>
        <Icon name="time-outline" label="Opening hours" tone="ink2" />
        <Text variant="smStrong" tabular style={styles.fill}>
          {hoursOf(restaurant)}
        </Text>
        <Text variant="caption" tone="ink2" tabular align="end">
          {bandOf(restaurant)}
        </Text>
      </View>
      <Text variant="h3" style={styles.dishes}>
        Menu highlights
      </Text>
      {restaurant.menu.map((dish, index) => (
        <View key={dish.name}>
          {index > 0 ? <Divider /> : null}
          <View style={styles.dish} accessible accessibilityLabel={`${dish.name}, ${money(dish.price)}`}>
            <Text variant="body" style={styles.fill}>
              {dish.name}
            </Text>
            <Text variant="smStrong" tabular align="end">
              {money(dish.price)}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  gutter: { paddingHorizontal: layout.gutter },
  fill: { flex: 1 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: space.s12 },
  photo: { height: media.restaurantDetail, borderRadius: radius.image },
  name: { marginTop: space.s16 },
  description: { marginTop: space.s8 },
  hours: { marginTop: space.s16, flexDirection: 'row', alignItems: 'center', gap: space.s8 },
  dishes: { marginTop: space.s24 },
  dish: {
    minHeight: layout.hit,
    paddingVertical: space.s8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s12,
  },
  label: { marginTop: space.s24, marginBottom: space.s8, paddingHorizontal: layout.gutter },
  slots: {
    paddingHorizontal: layout.gutter,
    marginBottom: space.s16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.s8,
  },
  slot: {
    flexGrow: 1,
    flexBasis: '30%',
    minHeight: layout.button,
    borderRadius: radius.button,
    borderWidth: border.line,
    borderColor: colors.line,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taken: { backgroundColor: colors.sandDeep, borderColor: colors.sandDeep },
  selected: { backgroundColor: colors.night, borderColor: colors.night },
  note: { marginTop: space.s12 },
  footer: { gap: space.s12 },
});
