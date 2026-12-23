import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { featureLabels } from '../data/properties';
import type { Feature, Filters } from '../data/types';
import { money } from '../lib/format';
import { openFilters } from '../lib/mock-api';
import { count } from '../lib/rtl';
import { layout, space } from '../theme';
import { Checkbox } from './Checkbox';
import { ChipRow } from './ChipRow';
import { FilterChip } from './FilterChip';
import { Pressable } from './Pressable';
import { PrimaryButton } from './PrimaryButton';
import { RangeSlider } from './RangeSlider';
import { SecondaryButton } from './SecondaryButton';
import { Sheet } from './Sheet';
import { Text } from './Text';

const PRICE_STEP = 250;
const starOptions = [3, 4, 5];
const featureOptions = Object.keys(featureLabels) as Feature[];

const toggle = <T,>(list: T[], item: T) =>
  list.includes(item) ? list.filter((other) => other !== item) : [...list, item];

type Props = {
  isOpen: boolean;
  value: Filters;
  /** How many stays a set of filters would leave. */
  countFor: (filters: Filters) => number;
  onApply: (filters: Filters) => void;
  onClose: () => void;
};

export function FiltersSheet(props: Props) {
  const [isMounted, setMounted] = useState(props.isOpen);
  if (props.isOpen && !isMounted) setMounted(true);
  if (!isMounted) return null;
  return <Draft {...props} onClosed={() => setMounted(false)} />;
}

/** Holds the changes until they are applied, so closing the sheet drops them. */
function Draft({ isOpen, value, countFor, onApply, onClose, onClosed }: Props & { onClosed: () => void }) {
  const [draft, setDraft] = useState(value);
  const matches = countFor(draft);
  const [lowest, highest] = openFilters.price;

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      onClosed={onClosed}
      title="Filters"
      footer={
        <View style={styles.footer}>
          <SecondaryButton label="Clear" onPress={() => setDraft(openFilters)} />
          <PrimaryButton
            size="bar"
            label={matches > 0 ? `Show ${count(matches, 'stay')}` : 'No matching stays'}
            isDisabled={matches === 0}
            onPress={() => {
              onApply(draft);
              onClose();
            }}
            style={styles.fill}
          />
        </View>
      }
    >
      <View style={styles.section}>
        <Text variant="h3" accessibilityRole="header">
          Price per night
        </Text>
        <Text variant="smStrong" tabular accessibilityLiveRegion="polite">
          {`${money(draft.price[0])} – ${money(draft.price[1])}`}
        </Text>
        <RangeSlider
          min={lowest}
          max={highest}
          step={PRICE_STEP}
          value={draft.price}
          onChange={(price) => setDraft((current) => ({ ...current, price }))}
        />
      </View>

      <View style={styles.section}>
        <Text variant="h3" accessibilityRole="header" style={styles.title}>
          Hotel class
        </Text>
        <ChipRow isWrapping>
          {starOptions.map((stars) => (
            <FilterChip
              key={stars}
              label={count(stars, 'star')}
              isActive={draft.stars.includes(stars)}
              onPress={() => setDraft({ ...draft, stars: toggle(draft.stars, stars) })}
            />
          ))}
        </ChipRow>
      </View>

      <View style={styles.section}>
        <Text variant="h3" accessibilityRole="header">
          Amenities
        </Text>
        {featureOptions.map((feature) => {
          const isChecked = draft.features.includes(feature);
          return (
            <Pressable
              key={feature}
              role="checkbox"
              label={featureLabels[feature]}
              state={{ checked: isChecked }}
              haptic="selection"
              isRepeatable
              onPress={() => setDraft({ ...draft, features: toggle(draft.features, feature) })}
              style={styles.check}
            >
              <Checkbox isChecked={isChecked} />
              <Text variant="body" style={styles.fill}>
                {featureLabels[feature]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: space.s8, marginBottom: space.s20, paddingHorizontal: layout.gutter },
  title: { marginBottom: space.s12 },
  check: { minHeight: layout.listRow, flexDirection: 'row', alignItems: 'center', gap: space.s12 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: space.s12 },
  fill: { flex: 1 },
});
