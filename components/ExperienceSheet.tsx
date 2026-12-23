import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import type { Experience } from '../data/types';
import { money } from '../lib/format';
import { addExtra, bookableDays, firstBookableDay } from '../lib/mock-api';
import { haptics, layout, space } from '../theme';
import { Banner } from './Banner';
import { DateChips } from './DateChips';
import { Divider } from './Divider';
import { originOf } from './ExperienceCard';
import { PrimaryButton } from './PrimaryButton';
import { Sheet, useRetained } from './Sheet';
import { Stepper } from './Stepper';
import { Text } from './Text';
import { showToast } from './Toast';

/** Below this window height the half sheet would hide the live total under its footer. */
const ROOMY = 760;

type Props = { experience: Experience | null; onClose: () => void };

export function ExperienceSheet({ experience, onClose }: Props) {
  const { item, release } = useRetained(experience);
  if (!item) return null;
  return <AddExperience key={item.id} experience={item} isOpen={experience !== null} onClose={onClose} onClosed={release} />;
}

type AddProps = { experience: Experience; isOpen: boolean; onClose: () => void; onClosed: () => void };

function AddExperience({ experience, isOpen, onClose, onClosed }: AddProps) {
  const [date, setDate] = useState(() => firstBookableDay(experience.propertyId));
  const [guests, setGuests] = useState(2);
  const [isBusy, setBusy] = useState(false);
  const [hasFailed, setFailed] = useState(false);
  const { height, fontScale } = useWindowDimensions();
  const total = guests * experience.price;

  const add = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await addExtra(
        { kind: 'experience', itemId: experience.id, date, time: experience.startsAt, party: guests, note: '' },
        experience.propertyId,
      );
      haptics.success();
      onClose();
      showToast('Added to your trip');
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
      title={experience.name}
      detent={height < ROOMY * fontScale ? 'large' : 'medium'}
      footer={
        <View style={styles.footer}>
          {hasFailed ? <Banner text="That was not added. Try again." /> : null}
          <PrimaryButton
            label={`Add · ${money(total)}`}
            onPress={add}
            isBusy={isBusy}
            busyLabel="Adding…"
            size="bar"
          />
        </View>
      }
    >
      <Text variant="sm" tone="ink2" align="center" style={styles.gutter}>
        {`${originOf(experience)} · ${experience.duration}`}
      </Text>
      <Text variant="bodyStrong" style={styles.label}>
        Date
      </Text>
      <DateChips days={bookableDays()} value={date} onChange={setDate} />
      <View style={[styles.gutter, styles.guests]}>
        <Stepper label="Guests" value={guests} min={1} max={8} onChange={setGuests} />
        <Divider />
        <View style={styles.total} accessible accessibilityLiveRegion="polite">
          <Text variant="body" tone="ink2" style={styles.fill}>
            Total
          </Text>
          <Text variant="bodyStrong" tabular>
            {`${guests} × ${money(experience.price, false)} = ${money(total)}`}
          </Text>
        </View>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  gutter: { paddingHorizontal: layout.gutter },
  label: { marginTop: space.s12, marginBottom: space.s4, paddingHorizontal: layout.gutter },
  guests: { marginTop: space.s8 },
  total: { minHeight: layout.button, flexDirection: 'row', alignItems: 'center', gap: space.s12 },
  fill: { flex: 1 },
  footer: { gap: space.s12 },
});
