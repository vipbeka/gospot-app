import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useSharedValue } from 'react-native-reanimated';

import { AlertsSheet, hasUnreadAlerts } from '../../components/AlertsSheet';
import { Appear } from '../../components/Appear';
import { partyOf } from '../../components/BookingCard';
import { Card } from '../../components/Card';
import { ChipRow } from '../../components/ChipRow';
import { CrossFade } from '../../components/CrossFade';
import { DiningCard, DiningCardSkeleton } from '../../components/DiningCard';
import { Divider } from '../../components/Divider';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { ExperienceCard, ExperienceCardSkeleton } from '../../components/ExperienceCard';
import { ExperienceSheet } from '../../components/ExperienceSheet';
import { FilterChip } from '../../components/FilterChip';
import { Icon } from '../../components/Icon';
import { IconButton } from '../../components/IconButton';
import { Logo } from '../../components/Logo';
import { Photo } from '../../components/Photo';
import { PhotoFoot } from '../../components/PhotoFoot';
import { Pressable, usePressStyle } from '../../components/Pressable';
import { PropertyCard, PropertyCardSkeleton } from '../../components/PropertyCard';
import { Screen } from '../../components/Screen';
import { SectionHeader, SectionHeaderSkeleton } from '../../components/SectionHeader';
import { Skeleton } from '../../components/Skeleton';
import { TableSheet } from '../../components/TableSheet';
import { Text } from '../../components/Text';
import { homeCities, lowestRate, properties, regionOf } from '../../data/properties';
import type { Experience, IconName, Restaurant, Stay } from '../../data/types';
import { dateRange, money } from '../../lib/format';
import { getHome, nightsBetween, recommend, useLoad } from '../../lib/mock-api';
import { count } from '../../lib/rtl';
import { displayName, getState, saveQuietly, setState, useStore } from '../../lib/storage';
import { colors, layout, mark, media, motion, radius, shadow, space } from '../../theme';

const featured = properties[0];

export default function Home() {
  const stay = useStore((state) => state.stay);
  const firstName = useStore(displayName).split(' ')[0];
  const hasUnread = useStore(hasUnreadAlerts);
  const [areAlertsOpen, setAlertsOpen] = useState(false);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [experience, setExperience] = useState<Experience | null>(null);
  const { status, data, isRefreshing, reload, refresh } = useLoad(getHome, 'home');

  const openAlerts = () => {
    setAlertsOpen(true);
    saveQuietly({ readAlerts: getState().bookings.map((booking) => booking.ref) });
  };

  return (
    <Screen
      nav="none"
      isTab
      onRefresh={refresh}
      overlap={space.s48}
      masthead={
        <View style={styles.header}>
          <View style={styles.greeting}>
            <Text variant="caption" tone="onNight2">
              {firstName ? `Good evening, ${firstName}` : 'Good evening'}
            </Text>
            <Logo isHeader />
          </View>
          <IconButton
            name="notifications-outline"
            label={hasUnread ? 'Notifications, one is new' : 'Notifications'}
            tone="onNight"
            hasDot={hasUnread}
            onPress={openAlerts}
            style={styles.bell}
          />
        </View>
      }
      contentStyle={styles.content}
    >
      <SearchCard stay={stay} />

      <View style={styles.chips}>
        <ChipRow>
          {homeCities.map((city) => (
            <FilterChip
              key={city}
              label={city}
              isActive={city === stay.city}
              onPress={() => setState({ stay: { ...stay, city } })}
            />
          ))}
        </ChipRow>
      </View>

      {status === 'error' ? (
        <ErrorState title="The home page could not load" onRetry={reload} />
      ) : status === 'loading' || !data ? (
        <HomeSkeleton />
      ) : data.stays.length === 0 ? (
        <EmptyState
          icon="bed-outline"
          iconLabel="Stays"
          title="No stays available right now"
          body="Refresh in a moment, or pick another destination."
          action="Refresh"
          onAction={reload}
        />
      ) : (
        <>
          <Appear index={0} style={styles.gutter}>
            <Hero />
          </Appear>

          <Appear index={1} style={[styles.gutter, styles.section]}>
            <SectionHeader
              title="Stays we recommend"
              action={{ label: 'See all', spoken: 'See all stays', onPress: () => router.push('/results') }}
            />
            <CrossFade token={stay.city ?? ''} style={styles.stays}>
              {recommend(stay.city).map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </CrossFade>
          </Appear>

          <Row
            index={3}
            title="Restaurants in our hotels"
            spoken="See all restaurants"
            onAll={() => router.navigate('/dining')}
          >
            {isRefreshing ? (
              <TablesSkeleton />
            ) : (
              data.tables.map((item) => (
                <DiningCard key={item.id} restaurant={item} onPress={() => setRestaurant(item)} />
              ))
            )}
          </Row>

          <Row
            index={4}
            title="Experiences near you"
            spoken="See all experiences"
            onAll={() => router.push('/experiences')}
          >
            {isRefreshing ? (
              <TripsSkeleton />
            ) : (
              data.trips.map((item) => (
                <ExperienceCard key={item.id} experience={item} onPress={() => setExperience(item)} />
              ))
            )}
          </Row>
        </>
      )}

      <AlertsSheet isOpen={areAlertsOpen} onClose={() => setAlertsOpen(false)} />
      <TableSheet restaurant={restaurant} view="details" onClose={() => setRestaurant(null)} />
      <ExperienceSheet experience={experience} onClose={() => setExperience(null)} />
    </Screen>
  );
}

function SearchCard({ stay }: { stay: Stay }) {
  const pressed = useSharedValue(0);
  const feedback = usePressStyle(pressed, motion.press.softScale);

  const rows: { focus: string; icon: IconName; label: string; value: string }[] = [
    {
      focus: 'city',
      icon: 'location-outline',
      label: 'Destination',
      value: stay.city ? `${stay.city}, ${regionOf(stay.city)}` : 'Where to?',
    },
    {
      focus: 'dates',
      icon: 'calendar-outline',
      label: 'Dates',
      value:
        stay.start && stay.end
          ? `${dateRange(stay.start, stay.end)} · ${count(nightsBetween(stay.start, stay.end), 'night')}`
          : 'Choose your dates',
    },
    {
      focus: 'guests',
      icon: 'people-outline',
      label: 'Guests',
      value: `${partyOf(stay)} · ${count(stay.rooms, 'room')}`,
    },
  ];

  return (
    <Animated.View style={[styles.gutter, feedback]}>
      <Card style={shadow.card}>
        {rows.map((row, index) => (
          <View key={row.focus}>
            {index > 0 ? <Divider isInset /> : null}
            <Pressable
              progress={pressed}
              label={`${row.label}: ${row.value}`}
              hint="Opens search"
              onPress={() => router.push({ pathname: '/search', params: { focus: row.focus } })}
              style={styles.searchRow}
            >
              <Icon name={row.icon} label={row.label} tone="ink2" />
              <View style={styles.fill}>
                <Text variant="caption" tone="ink3">
                  {row.label}
                </Text>
                <Text variant="bodyStrong" tabular>
                  {row.value}
                </Text>
              </View>
            </Pressable>
          </View>
        ))}
      </Card>
    </Animated.View>
  );
}

function Hero() {
  const offer = `From ${money(lowestRate)} per night · Free cancellation`;
  const title = 'Six houses along one line\u00A0of\u00A0sea';

  return (
    <Pressable
      label={`GoSpot picks: ${title}, ${offer}`}
      onPress={() => router.push(`/property/${featured.id}`)}
    >
      <Photo source={featured.photos[1]} style={styles.hero}>
        <PhotoFoot size="block">
          <Text variant="caption" tone="yellow">
            GoSpot picks
          </Text>
          <Text cut="hero" tone="onNight">
            {title}
          </Text>
          <View style={styles.heroFoot}>
            <Text variant="caption" tone="onNight" tabular style={styles.fill}>
              {offer}
            </Text>
            <View style={styles.arrow}>
              <Icon name="arrow-forward-outline" label="Open" tone="night" />
            </View>
          </View>
        </PhotoFoot>
      </Photo>
    </Pressable>
  );
}

type RowProps = { index: number; title: string; spoken: string; onAll: () => void; children: ReactNode };

function Row({ index, title, spoken, onAll, children }: RowProps) {
  return (
    <Appear index={index} style={styles.section}>
      <View style={styles.gutter}>
        <SectionHeader title={title} action={{ label: 'See all', spoken, onPress: onAll }} />
      </View>
      <ChipRow gap="cards">{children}</ChipRow>
    </Appear>
  );
}

const three = [0, 1, 2];

const TablesSkeleton = () => three.map((key) => <DiningCardSkeleton key={key} />);

const TripsSkeleton = () => three.map((key) => <ExperienceCardSkeleton key={key} />);

function HomeSkeleton() {
  return (
    <>
      <View style={styles.gutter}>
        <Skeleton height={media.hero} radius={radius.card} />
      </View>
      <View style={[styles.gutter, styles.section]}>
        <SectionHeaderSkeleton />
        <View style={styles.stays}>
          <PropertyCardSkeleton />
          <PropertyCardSkeleton />
        </View>
      </View>
      <View style={styles.section}>
        <View style={styles.gutter}>
          <SectionHeaderSkeleton />
        </View>
        <ChipRow gap="cards">
          <TablesSkeleton />
        </ChipRow>
      </View>
      <View style={styles.section}>
        <View style={styles.gutter}>
          <SectionHeaderSkeleton />
        </View>
        <ChipRow gap="cards">
          <TripsSkeleton />
        </ChipRow>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: space.s24 },
  fill: { flex: 1 },
  gutter: { marginHorizontal: layout.gutter },
  section: { marginTop: layout.section },
  header: { flexDirection: 'row', alignItems: 'center' },
  greeting: { flex: 1, gap: space.s4 },
  bell: { marginEnd: -space.s12 },
  searchRow: {
    minHeight: space.s64,
    paddingVertical: space.s8,
    paddingHorizontal: layout.cardPadding,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s16,
  },
  chips: { marginTop: space.s12, marginBottom: space.s16 },
  hero: { minHeight: media.hero, borderRadius: radius.card },
  heroFoot: { marginTop: space.s4, flexDirection: 'row', alignItems: 'center', gap: space.s12 },
  arrow: {
    width: mark.heroArrow,
    height: mark.heroArrow,
    borderRadius: radius.chip,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stays: { gap: layout.listGap },
});
