import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type TextInputInstance } from 'react-native';
import type Animated from 'react-native-reanimated';

import { Calendar } from '../components/Calendar';
import { Field } from '../components/Field';
import { Icon } from '../components/Icon';
import { Pressable } from '../components/Pressable';
import { PrimaryButton } from '../components/PrimaryButton';
import { Sheet } from '../components/Sheet';
import { Stepper } from '../components/Stepper';
import { Text } from '../components/Text';
import { TextButton } from '../components/TextButton';
import { cities, regionOf } from '../data/properties';
import type { City, Region, Stay } from '../data/types';
import { dateLong, dateRange } from '../lib/format';
import { nightsBetween } from '../lib/mock-api';
import { count } from '../lib/rtl';
import { getState, rememberCity, setState, useStore } from '../lib/storage';
import { layout, space } from '../theme';

type Section = 'city' | 'dates' | 'guests';

const DEBOUNCE_MS = 120;
const emptyStay: Stay = { city: null, start: null, end: null, adults: 2, children: 0, rooms: 1 };
const regions = [...new Set(cities.map((item) => item.region))];

const fold = (text: string) => text.toLowerCase();

const clean = (text: string) => fold(text.trim());

export default function Search() {
  const { focus = 'city', from } = useLocalSearchParams<{ focus?: Section; from?: string }>();
  const [isOpen, setOpen] = useState(true);
  const [stay, setStay] = useState(() => getState().stay);
  const [query, setQuery] = useState(stay.city ?? '');
  const [needle, setNeedle] = useState('');
  const [isBrowsing, setBrowsing] = useState(focus === 'city' || !stay.city);
  const [isWarned, setWarned] = useState(false);
  const field = useRef<TextInputInstance>(null);
  const scroll = useRef<Animated.ScrollView>(null);
  const destination = useRef<Href | null>(null);

  const { city, start, end } = stay;
  const nights = start && end ? nightsBetween(start, end) : 0;
  const isComplete = city !== null && nights > 0;

  useEffect(() => {
    const timer = setTimeout(() => setNeedle(query === city ? '' : clean(query)), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [city, query]);

  const update = (patch: Partial<Stay>) => {
    setStay({ ...stay, ...patch });
    setWarned(false);
  };

  const type = (text: string) => {
    setQuery(text);
    setBrowsing(true);
    update({ city: cities.find((item) => clean(item.name) === clean(text))?.name ?? null });
  };

  const pick = (name: string) => {
    setQuery(name);
    setNeedle('');
    setBrowsing(false);
    update({ city: name });
    field.current?.blur();
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const submitCity = () => {
    const [first] = matchesFor(clean(query));
    if (query.trim() && first) pick(first.name);
  };

  const clear = () => {
    setStay(emptyStay);
    setQuery('');
    setNeedle('');
    setBrowsing(true);
    setWarned(false);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const search = () => {
    if (!city || !start || !end) return;
    const isSamePlace = city === getState().stay.city;
    setState({ stay });
    rememberCity(city);
    if (from !== 'rooms' || !isSamePlace) {
      const { adults, children, rooms } = stay;
      destination.current = { pathname: '/results', params: { city, start, end, adults, children, rooms } };
    }
    setOpen(false);
  };

  const leave = () => {
    if (destination.current) router.dismissTo(destination.current);
    else if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const reveal =
    (section: Section) =>
    ({ nativeEvent }: LayoutChangeEvent) => {
      if (section !== focus || hasRevealed.current) return;
      hasRevealed.current = true;
      scroll.current?.scrollTo({ y: nativeEvent.layout.y - space.s8, animated: false });
    };
  const hasRevealed = useRef(focus === 'city');

  return (
    <Sheet
      isOpen={isOpen}
      onClose={() => setOpen(false)}
      onClosed={leave}
      title="Search"
      end={<TextButton label="Clear" spoken="Clear the search" onPress={clear} />}
      scrollRef={(node) => {
        scroll.current = node;
      }}
      footer={
        <View style={styles.footer}>
          {isWarned ? (
            <Text variant="sm" tone="danger" align="center" accessibilityRole="alert">
              Choose a destination and dates first.
            </Text>
          ) : null}
          <PrimaryButton
            label={nights > 0 ? `Search · ${count(nights, 'night')}` : 'Search'}
            onPress={search}
            isDisabled={!isComplete}
            onBlockedPress={() => setWarned(true)}
          />
        </View>
      }
    >
      <View style={styles.first}>
        <Heading title="Destination" />
        <Field
          label="Destination"
          isLabelHidden
          size="slim"
          icon="search-outline"
          placeholder="Where to?"
          value={query}
          onChangeText={type}
          onFocus={() => setBrowsing(true)}
          onSubmitEditing={submitCity}
          autoFocus={focus === 'city'}
          selectTextOnFocus
          autoCorrect={false}
          returnKeyType="search"
          inputRef={field}
          style={styles.gutter}
        />
        {isBrowsing ? <Places needle={needle} chosen={city} onPick={pick} /> : null}
      </View>

      <View style={styles.section} onLayout={reveal('dates')}>
        <Heading title="Dates" />
        <Text variant="smStrong" tabular accessibilityLiveRegion="polite" style={styles.selection}>
          {start && end
            ? `${dateRange(start, end)} · ${count(nights, 'night')}`
            : start
              ? `${dateLong(start)} · Choose your departure day`
              : ' '}
        </Text>
        <View style={styles.calendar}>
          <Calendar start={start} end={end} onChange={(from, to) => update({ start: from, end: to })} />
        </View>
      </View>

      <View style={styles.section} onLayout={reveal('guests')}>
        <Heading title="Guests and rooms" />
        <View style={styles.gutter}>
          <Stepper label="Adults" value={stay.adults} min={1} max={6} onChange={(adults) => update({ adults })} />
          <Stepper label="Children" value={stay.children} min={0} max={4} onChange={(children) => update({ children })} />
          <Stepper label="Rooms" value={stay.rooms} min={1} max={4} onChange={(rooms) => update({ rooms })} />
          <Text variant="caption" tone="ink3" style={styles.note}>
            Children up to 12 years.
          </Text>
        </View>
      </View>
    </Sheet>
  );
}

function Heading({ title }: { title: string }) {
  return (
    <Text variant="h3" accessibilityRole="header" style={styles.heading}>
      {title}
    </Text>
  );
}

const matchesFor = (needle: string) => cities.filter((item) => fold(item.name).includes(needle));

type PlacesProps = { needle: string; chosen: string | null; onPick: (city: string) => void };

/** Recent and grouped cities while nothing is typed, matches afterwards. */
function Places({ needle, chosen, onPick }: PlacesProps) {
  const recents = useStore((state) => state.recents);
  const row = (item: City, icon: 'time-outline' | 'location-outline') => (
    <PlaceRow key={item.name} city={item} icon={icon} needle={needle} isChosen={item.name === chosen} onPick={onPick} />
  );

  if (needle) {
    const matches = matchesFor(needle);
    if (matches.length > 0) return <View style={styles.places}>{matches.map((item) => row(item, 'location-outline'))}</View>;
    return (
      <View style={[styles.gutter, styles.none]} accessibilityLiveRegion="polite">
        <Text variant="bodyStrong" align="center">
          No city by that name
        </Text>
        <Text variant="sm" tone="ink2" align="center">
          Try El Gouna or Sharm El Sheikh
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.places}>
      {recents.length > 0 ? <GroupTitle title="Recent searches" /> : null}
      {recents.map((name) => {
        const region = regionOf(name);
        return region ? row({ name, region }, 'time-outline') : null;
      })}
      <GroupTitle title="Cities" />
      {regions.map((region) => (
        <View key={region}>
          <RegionTitle region={region} />
          {cities.filter((item) => item.region === region).map((item) => row(item, 'location-outline'))}
        </View>
      ))}
    </View>
  );
}

function GroupTitle({ title }: { title: string }) {
  return (
    <Text variant="smStrong" accessibilityRole="header" style={styles.groupTitle}>
      {title}
    </Text>
  );
}

function RegionTitle({ region }: { region: Region }) {
  return (
    <Text variant="overline" tone="ink2" style={styles.region}>
      {region}
    </Text>
  );
}

type RowProps = {
  city: City;
  icon: 'time-outline' | 'location-outline';
  needle: string;
  isChosen: boolean;
  onPick: (city: string) => void;
};

function PlaceRow({ city, icon, needle, isChosen, onPick }: RowProps) {
  const at = needle ? fold(city.name).indexOf(needle) : -1;

  return (
    <Pressable
      label={`${city.name}, ${city.region}`}
      state={{ selected: isChosen }}
      onPress={() => onPick(city.name)}
      style={styles.row}
    >
      <Icon name={icon} label={icon === 'time-outline' ? 'Recent search' : 'City'} tone="ink3" />
      {at < 0 ? (
        <Text variant={isChosen ? 'bodyStrong' : 'body'} tone={isChosen ? 'night' : 'ink'} style={styles.fill}>
          {city.name}
        </Text>
      ) : (
        <Text variant="body" tone="ink2" style={styles.fill}>
          {city.name.slice(0, at)}
          <Text variant="body" tone="night">
            {city.name.slice(at, at + needle.length)}
          </Text>
          {city.name.slice(at + needle.length)}
        </Text>
      )}
      <Text variant="caption" tone="ink3">
        {city.region}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  gutter: { marginHorizontal: layout.gutter },
  fill: { flex: 1 },
  first: { paddingTop: space.s8 },
  section: { marginTop: layout.section },
  heading: { marginHorizontal: layout.gutter, marginBottom: space.s8 },
  places: { marginTop: space.s8 },
  groupTitle: { marginTop: space.s12, marginHorizontal: layout.gutter },
  region: { marginTop: space.s8, marginHorizontal: layout.gutter },
  row: {
    minHeight: layout.listRow,
    paddingHorizontal: layout.gutter,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s12,
  },
  none: { paddingVertical: space.s24 },
  selection: { marginHorizontal: layout.gutter },
  calendar: { paddingHorizontal: space.s8 },
  note: { marginTop: space.s4 },
  footer: { gap: space.s8 },
});
