import { router, useLocalSearchParams } from 'expo-router';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { Linking, Share, StyleSheet, View } from 'react-native';

import { Appear } from '../../components/Appear';
import { CancellationPolicy } from '../../components/Cancellation';
import { ChipRow } from '../../components/ChipRow';
import { DiningRow, DiningRowSkeleton } from '../../components/DiningCard';
import { Divider } from '../../components/Divider';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { Expandable } from '../../components/Expandable';
import { ExperienceCard, ExperienceCardSkeleton } from '../../components/ExperienceCard';
import { ExperienceSheet } from '../../components/ExperienceSheet';
import { Gallery, GallerySkeleton } from '../../components/Gallery';
import { Icon } from '../../components/Icon';
import { IconButton } from '../../components/IconButton';
import { Pattern } from '../../components/Pattern';
import { Pressable } from '../../components/Pressable';
import { PrimaryButton } from '../../components/PrimaryButton';
import { RatingBadge } from '../../components/RatingBadge';
import { Reflow } from '../../components/Reflow';
import { ReviewItem } from '../../components/ReviewItem';
import { ReviewsSheet } from '../../components/ReviewsSheet';
import { Screen } from '../../components/Screen';
import { SecondaryButton } from '../../components/SecondaryButton';
import { SectionHeader, SectionHeaderSkeleton } from '../../components/SectionHeader';
import { Skeleton } from '../../components/Skeleton';
import { StickyBar } from '../../components/StickyBar';
import { SubScores } from '../../components/SubScores';
import { TableSheet } from '../../components/TableSheet';
import { Text, useEnlarged } from '../../components/Text';
import { TextButton } from '../../components/TextButton';
import { ratingWord } from '../../data/properties';
import type { Amenity, Experience, Property, Restaurant } from '../../data/types';
import { money } from '../../lib/format';
import { getProperty, useLoad } from '../../lib/mock-api';
import { count } from '../../lib/rtl';
import { useStore } from '../../lib/storage';
import { colors, layout, media, radius, space } from '../../theme';

const EXCERPTS = 2;

const placeOf = ({ stars, city, area }: Property) => `${count(stars, 'star')} · ${area}, ${city}`;

const shareProperty = (property: Property) => {
  const message = `${property.name}, ${property.city}. From ${money(property.from)} per night on GoSpot.`;
  Share.share({ message }).catch(() => undefined);
};

const openDirections = ({ coordinates, name }: Property) => {
  const { latitude, longitude } = coordinates;
  const query = `daddr=${latitude},${longitude}&q=${encodeURIComponent(name)}`;
  Linking.openURL(`https://maps.apple.com/?${query}`).catch(() => undefined);
};

export default function PropertyPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { status, data, reload } = useLoad(() => getProperty(id), id);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [view, setView] = useState<'details' | 'form'>('details');
  const [experience, setExperience] = useState<Experience | null>(null);
  const [isReading, setReading] = useState(false);

  const openTable = (item: Restaurant, nextView: typeof view) => {
    setView(nextView);
    setRestaurant(item);
  };

  if (status === 'error' || (status === 'ready' && !data)) {
    return (
      <Screen>
        {status === 'error' ? (
          <ErrorState onRetry={reload} />
        ) : (
          <EmptyState
            icon="bed-outline"
            iconLabel="Stay"
            title="This stay is not on offer right now"
            body="Browse the other houses, or come back later."
            action="Browse stays"
            onAction={() => router.dismissTo('/results')}
          />
        )}
      </Screen>
    );
  }

  if (!data) {
    return (
      <Screen nav="collapsing">
        <PropertySkeleton />
      </Screen>
    );
  }

  const { property, tables, trips } = data;

  return (
    <Screen
      nav="collapsing"
      title={property.name}
      end={<IconButton name="share-outline" label="Share" onPress={() => shareProperty(property)} />}
      floatingEnd={
        <IconButton name="share-outline" label="Share" surface="floating" onPress={() => shareProperty(property)} />
      }
      sticky={
        <StickyBar
          start={
            <>
              <Text variant="caption" tone="ink3">
                From
              </Text>
              <Text variant="h3" tabular>
                {money(property.from)}
                <Text variant="caption" tone="ink2">
                  {' per night'}
                </Text>
              </Text>
            </>
          }
          end={
            <PrimaryButton
              size="bar"
              label="Choose a room"
              onPress={() => router.push(`/property/${property.id}/rooms`)}
            />
          }
        />
      }
    >
      <Gallery photos={property.photos} />
      <View style={styles.page}>
        <Intro property={property} onReadReviews={() => setReading(true)}>
          <Amenities items={property.amenities} />

          {tables.length > 0 ? (
            <Section
              title="Restaurants in the hotel"
              action={{ label: 'See all', spoken: 'See all restaurants', onPress: () => router.navigate('/dining') }}
            >
              <View style={styles.tables}>
                {tables.map((item, index) => (
                  <Appear key={item.id} index={index}>
                    <DiningRow
                      restaurant={item}
                      onPress={() => openTable(item, 'details')}
                      onBook={() => openTable(item, 'form')}
                    />
                  </Appear>
                ))}
              </View>
            </Section>
          ) : null}

          {trips.length > 0 ? (
            <Section
              title="Hotel experiences"
              isBleeding
              action={{ label: 'See all', spoken: 'See all experiences', onPress: () => router.push('/experiences') }}
            >
              <ChipRow gap="cards">
                {trips.map((item) => (
                  <ExperienceCard key={item.id} experience={item} hasAction onPress={() => setExperience(item)} />
                ))}
              </ChipRow>
            </Section>
          ) : null}

          <Section title="Location">
            <Place property={property} />
          </Section>

          {property.reviews.length > 0 ? (
            <Section title="Reviews">
              <Reviews property={property} onReadAll={() => setReading(true)} />
            </Section>
          ) : null}

          <Section title="Cancellation policy">
            <Policy />
          </Section>
        </Intro>
      </View>

      <TableSheet restaurant={restaurant} view={view} onClose={() => setRestaurant(null)} />
      <ExperienceSheet experience={experience} onClose={() => setExperience(null)} />
      <ReviewsSheet property={isReading ? property : null} onClose={() => setReading(false)} />
    </Screen>
  );
}

type IntroProps = { property: Property; onReadReviews: () => void; children: ReactNode };

/** Name, rating and description. What follows slides down when the description opens. */
function Intro({ property, onReadReviews, children }: IntroProps) {
  const [isOpen, setOpen] = useState(false);
  const score = property.score.toFixed(1);
  const reviews = count(property.reviewCount, 'review');

  return (
    <>
      <View style={styles.gutter}>
        <Text cut="title" accessibilityRole="header">
          {property.name}
        </Text>
        <Text variant="sm" tone="ink2">
          {placeOf(property)}
        </Text>
        <Pressable
          label={`Rated ${score} out of 10, ${ratingWord(property.score)}, ${reviews}`}
          hint="Opens the reviews"
          onPress={onReadReviews}
          style={styles.rating}
        >
          <RatingBadge score={property.score} size="large" />
          <Text variant="bodyStrong">{ratingWord(property.score)}</Text>
          <Text variant="sm" tone="ink3" tabular style={styles.shrink}>
            {reviews}
          </Text>
          <Icon name="chevron-forward-outline" label="Open reviews" tone="ink3" />
        </Pressable>
        <Expandable isOpen={isOpen} onOpen={() => setOpen(true)}>
          {property.description}
        </Expandable>
      </View>
      <Reflow style={styles.rest}>{children}</Reflow>
    </>
  );
}

function Amenities({ items }: { items: Amenity[] }) {
  const isEnlarged = useEnlarged();
  return (
    <View style={[styles.gutter, styles.amenities]}>
      {items.map((item) => (
        <View key={item.label} style={[styles.amenity, isEnlarged && styles.amenityWide]} accessible accessibilityLabel={item.label}>
          <Icon name={item.icon} label={item.label} tone="ink2" />
          <Text variant="caption" style={styles.fill}>
            {item.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

type SectionProps = {
  title: string;
  action?: ComponentProps<typeof SectionHeader>['action'];
  /** Rows that scroll past the screen edge keep their own gutter. */
  isBleeding?: boolean;
  children: ReactNode;
};

function Section({ title, action, isBleeding = false, children }: SectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.gutter}>
        <SectionHeader title={title} action={action} />
      </View>
      <View style={isBleeding ? undefined : styles.gutter}>{children}</View>
    </View>
  );
}

function Place({ property }: { property: Property }) {
  return (
    <View style={styles.place}>
      <Pattern name="sand" style={styles.placePattern} />
      <Icon name="location-outline" label="Location" tone="night" />
      <View style={styles.fill}>
        <Text variant="smStrong">{property.address}</Text>
        <Text variant="caption" tone="ink2">
          {property.landmark}
        </Text>
      </View>
      <SecondaryButton label="Directions" size="compact" onPress={() => openDirections(property)} />
    </View>
  );
}

function Reviews({ property, onReadAll }: { property: Property; onReadAll: () => void }) {
  return (
    <View style={styles.reviews}>
      <View style={styles.score}>
        <Text variant="h1" tabular accessibilityLabel={`Overall rating ${property.score.toFixed(1)} out of 10`}>
          {property.score.toFixed(1)}
        </Text>
        <Text variant="bodyStrong">{ratingWord(property.score)}</Text>
      </View>
      <SubScores scores={property.subScores} />
      {property.reviews.slice(0, EXCERPTS).map((review) => (
        <View key={review.id} style={styles.review}>
          <Divider />
          <ReviewItem review={review} isExcerpt />
        </View>
      ))}
      <TextButton
        label={`Read ${count(property.reviewCount, 'review')}`}
        onPress={onReadAll}
        style={styles.readAll}
      />
    </View>
  );
}

function Policy() {
  const start = useStore((state) => state.stay.start);
  return start ? <CancellationPolicy start={start} /> : null;
}

const three = [0, 1, 2];
const six = [0, 1, 2, 3, 4, 5];

function PropertySkeleton() {
  const isEnlarged = useEnlarged();
  return (
    <>
      <GallerySkeleton />
      <View style={styles.page}>
        <View style={styles.gutter}>
          <Skeleton line="h1" width="40%" />
          <Skeleton line="sm" width="50%" />
          <View style={styles.rating}>
            <Skeleton width={space.s48} height={space.s40} />
            <Skeleton line="bodyStrong" width={layout.narrowCard} />
          </View>
          <Skeleton line="body" />
          <Skeleton line="body" />
          <Skeleton line="body" width="70%" />
        </View>
        <View style={[styles.gutter, styles.amenities]}>
          {six.map((key) => (
            <View key={key} style={[styles.amenity, isEnlarged && styles.amenityWide]}>
              <Skeleton line="caption" width="75%" style={styles.fill} />
            </View>
          ))}
        </View>
        <View style={[styles.gutter, styles.section]}>
          <SectionHeaderSkeleton />
          <View style={styles.tables}>
            {three.map((key) => (
              <DiningRowSkeleton key={key} />
            ))}
          </View>
        </View>
        <View style={styles.section}>
          <View style={styles.gutter}>
            <SectionHeaderSkeleton />
          </View>
          <ChipRow gap="cards">
            {three.map((key) => (
              <ExperienceCardSkeleton key={key} hasAction />
            ))}
          </ChipRow>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  shrink: { flexShrink: 1 },
  gutter: { paddingHorizontal: layout.gutter },
  page: { marginTop: space.s4, paddingTop: space.s16, backgroundColor: colors.sand },
  rest: { backgroundColor: colors.sand },
  section: { marginTop: layout.section },
  rating: {
    alignSelf: 'flex-start',
    minHeight: layout.hit,
    marginTop: space.s12,
    marginBottom: space.s16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s8,
  },
  amenities: { paddingTop: space.s20, flexDirection: 'row', flexWrap: 'wrap', rowGap: space.s8 },
  amenity: {
    width: '33.33%',
    minHeight: layout.hit,
    paddingEnd: space.s8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s8,
  },
  amenityWide: { width: '50%' },
  tables: { gap: layout.listGap },
  place: {
    minHeight: media.place,
    padding: space.s12,
    paddingStart: space.s16,
    borderRadius: radius.card,
    backgroundColor: colors.sandDeep,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s12,
  },
  placePattern: { opacity: 0.4 },
  reviews: { gap: space.s16 },
  score: { flexDirection: 'row', alignItems: 'center', gap: space.s12 },
  review: { gap: space.s16 },
  readAll: { alignSelf: 'flex-start' },
});
