import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Appear } from '../components/Appear';
import { ChipRow } from '../components/ChipRow';
import { CrossFade } from '../components/CrossFade';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { FilterChip } from '../components/FilterChip';
import { FiltersSheet } from '../components/FiltersSheet';
import { IconButton } from '../components/IconButton';
import { PropertyCard, PropertyCardSkeleton } from '../components/PropertyCard';
import { RollingText } from '../components/RollingText';
import { Screen } from '../components/Screen';
import { SecondaryButton } from '../components/SecondaryButton';
import { Skeleton } from '../components/Skeleton';
import { SortSheet } from '../components/SortSheet';
import { StickyBar } from '../components/StickyBar';
import { Text } from '../components/Text';
import { TextButton } from '../components/TextButton';
import { featureLabels } from '../data/properties';
import type { Feature, Filters, Property, SortKey, Stay } from '../data/types';
import { dateRange, money } from '../lib/format';
import {
  activeFilters,
  applyFilters,
  getStays,
  getStaysPage,
  openFilters,
  PAGE_SIZE,
  useLoad,
} from '../lib/mock-api';
import { count } from '../lib/rtl';
import { getState, setState } from '../lib/storage';
import { colors, layout, space } from '../theme';

type Query = Partial<Record<keyof Stay, string>>;

/** The search arrives in the route. Opened without one, the screen shows the stay on the home card. */
function readStay(query: Query): Stay {
  const { stay } = getState();
  if (!query.city) return stay;
  return {
    city: query.city,
    start: query.start ?? stay.start,
    end: query.end ?? stay.end,
    adults: Number(query.adults ?? stay.adults),
    children: Number(query.children ?? stay.children),
    rooms: Number(query.rooms ?? stay.rooms),
  };
}

const chipFeatures: Feature[] = ['breakfast', 'freeCancellation', 'pool', 'privateBeach'];

export default function Results() {
  const query = useLocalSearchParams<Query>();
  const { city, start, end, adults, children, rooms } = readStay(query);
  const { status, data, isRefreshing, reload, refresh } = useLoad(
    () => getStays({ city, start, end, adults, children, rooms }),
    `${city}-${start}-${end}`,
  );
  const [filters, setFilters] = useState<Filters>(openFilters);
  const [sort, setSort] = useState<SortKey>('recommended');
  const [sheet, setSheet] = useState<'filters' | 'sort' | null>(null);

  useEffect(() => {
    setState({ stay: { city, start, end, adults, children, rooms } });
  }, [adults, children, city, end, rooms, start]);

  const matches = useMemo(() => applyFilters(data ?? [], filters, sort), [data, filters, sort]);
  const isLoading = status === 'loading' || isRefreshing;
  const isReady = status === 'ready' && !isRefreshing;
  const token = JSON.stringify([filters, sort]);
  const { stays, isAppending, isAtEnd, append } = usePages(matches, token);

  const amountOfStays = count(matches.length, 'stay');
  const amountOfFilters = activeFilters(filters);
  const editSearch = () => router.push('/search');

  return (
    <Screen
      title={city ?? 'All stays'}
      caption={[
        start && end ? dateRange(start, end) : null,
        count(adults + children, 'guest'),
        count(rooms, 'room'),
      ]
        .filter(Boolean)
        .join(' · ')}
      end={<IconButton name="create-outline" label="Edit search" onPress={editSearch} />}
      onRefresh={refresh}
      onEndReached={append}
      pinned={
        <View style={styles.filters}>
          <ChipRow>
            <FilterChip
              label="Filters"
              icon="options-outline"
              badge={amountOfFilters}
              onPress={() => setSheet('filters')}
            />
            <FilterChip label="All" isActive={amountOfFilters === 0} onPress={() => setFilters(openFilters)} />
            <FilterChip
              label={count(5, 'star')}
              isActive={filters.stars.includes(5)}
              onPress={() => setFilters({ ...filters, stars: toggle(filters.stars, 5) })}
            />
            {chipFeatures.map((feature) => (
              <FilterChip
                key={feature}
                label={featureLabels[feature]}
                isActive={filters.features.includes(feature)}
                onPress={() => setFilters({ ...filters, features: toggle(filters.features, feature) })}
              />
            ))}
          </ChipRow>
        </View>
      }
      sticky={
        <StickyBar
          size="slim"
          isHidden={!isReady || matches.length === 0}
          start={
            <>
              <Text variant="caption" tone="ink2" tabular>
                {amountOfStays}
              </Text>
              <Text variant="smStrong" tabular>
                {matches.length > 0 ? `From ${money(Math.min(...matches.map((item) => item.from)))}` : ''}
              </Text>
            </>
          }
          end={<SecondaryButton label="Sort" onPress={() => setSheet('sort')} />}
        />
      }
    >
      <View style={styles.gutter}>
        {status === 'error' ? (
          <ErrorState onRetry={reload} />
        ) : isLoading ? (
          <ResultsSkeleton />
        ) : data?.length === 0 ? (
          <EmptyState
            icon="compass-outline"
            iconLabel="Destination"
            title={`No stays in ${city} yet`}
            body="Pick another destination on the Red Sea to see what is available."
            action="Change destination"
            onAction={editSearch}
          />
        ) : (
          <>
            <View style={styles.count}>
              <View style={styles.countText}>
                <RollingText value={amountOfStays} variant="smStrong" tabular />
                <Text variant="smStrong"> · Prices include taxes</Text>
              </View>
              <TextButton label="Sort" spoken="Sort the results" onPress={() => setSheet('sort')} />
            </View>
            <CrossFade token={token}>
              {stays.length === 0 ? (
                <EmptyState
                  icon="funnel-outline"
                  iconLabel="Filters"
                  title="No stays match these filters"
                  body="Remove a filter or clear them all to see more."
                  action="Clear filters"
                  onAction={() => setFilters(openFilters)}
                />
              ) : (
                <View style={styles.list}>
                  {stays.map((property, index) => (
                    <Appear key={property.id} index={index}>
                      <PropertyCard property={property} size="full" />
                    </Appear>
                  ))}
                  {isAppending ? (
                    <View style={styles.append} accessible accessibilityLabel="Loading more">
                      <ActivityIndicator size="small" color={colors.ink3} />
                    </View>
                  ) : null}
                  {isAtEnd ? (
                    <Text variant="caption" tone="ink3" align="center" style={styles.end}>
                      You have reached the end
                    </Text>
                  ) : null}
                </View>
              )}
            </CrossFade>
          </>
        )}
      </View>

      <SortSheet isOpen={sheet === 'sort'} value={sort} onChange={setSort} onClose={() => setSheet(null)} />
      <FiltersSheet
        isOpen={sheet === 'filters'}
        value={filters}
        countFor={(draft) => applyFilters(data ?? [], draft, sort).length}
        onApply={setFilters}
        onClose={() => setSheet(null)}
      />
    </Screen>
  );
}

const toggle = <T,>(list: T[], item: T) =>
  list.includes(item) ? list.filter((other) => other !== item) : [...list, item];

/** Eight at a time. A change of filters or order starts again from the first page. */
function usePages(all: Property[], token: string) {
  const [shown, setShown] = useState(PAGE_SIZE);
  const [isAppending, setAppending] = useState(false);
  const current = useRef(token);
  current.current = token;

  useEffect(() => {
    setShown(PAGE_SIZE);
    setAppending(false);
  }, [token]);

  const append = useCallback(async () => {
    if (isAppending || shown >= all.length) return;
    setAppending(true);
    const next = await getStaysPage(all, shown / PAGE_SIZE);
    if (current.current !== token) return;
    setShown(shown + next.length);
    setAppending(false);
  }, [all, isAppending, shown, token]);

  return { stays: all.slice(0, shown), isAppending, isAtEnd: shown >= all.length, append };
}

function ResultsSkeleton() {
  return (
    <>
      <View style={styles.count}>
        <Skeleton line="smStrong" width="60%" style={styles.fill} />
      </View>
      <View style={styles.list}>
        <PropertyCardSkeleton size="full" />
        <PropertyCardSkeleton size="full" />
        <PropertyCardSkeleton size="full" />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  filters: { minHeight: layout.filterRow, justifyContent: 'center' },
  gutter: { paddingHorizontal: layout.gutter },
  count: {
    minHeight: layout.hit,
    marginTop: space.s4,
    marginBottom: space.s4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.s12,
  },
  fill: { flex: 1 },
  countText: { flexShrink: 1, flexDirection: 'row', flexWrap: 'wrap' },
  list: { gap: layout.listGap },
  append: { height: space.s40, alignItems: 'center', justifyContent: 'center' },
  end: { paddingVertical: space.s12 },
});
