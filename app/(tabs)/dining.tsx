import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Appear } from '../../components/Appear';
import { CrossFade } from '../../components/CrossFade';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { RestaurantCard, RestaurantCardSkeleton } from '../../components/RestaurantCard';
import { Screen } from '../../components/Screen';
import { Segmented } from '../../components/Segmented';
import { TableSheet } from '../../components/TableSheet';
import { Text } from '../../components/Text';
import type { Restaurant } from '../../data/types';
import { getRestaurants, useLoad } from '../../lib/mock-api';
import { layout, space } from '../../theme';

type Segment = 'inside' | 'near';

const segments: { id: Segment; label: string }[] = [
  { id: 'inside', label: 'In our hotels' },
  { id: 'near', label: 'Near you' },
];

export default function Dining() {
  const [segment, setSegment] = useState<Segment>('inside');
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [view, setView] = useState<'details' | 'form'>('details');
  const { status, data, reload } = useLoad(getRestaurants, 'restaurants');

  const isNear = segment === 'near';
  const list = isNear ? [...(data ?? [])].sort((a, b) => a.walkMinutes - b.walkMinutes) : (data ?? []);

  const open = (item: Restaurant, nextView: typeof view) => {
    setView(nextView);
    setRestaurant(item);
  };

  return (
    <Screen
      nav="none"
      isTab
      overlap={layout.chip / 2}
      masthead={
        <>
          <Text variant="h1" tone="onNight" accessibilityRole="header">
            Dining
          </Text>
          <Text variant="caption" tone="onNight2">
            Inside GoSpot hotels
          </Text>
        </>
      }
      contentStyle={styles.content}
    >
      <Segmented options={segments} value={segment} onChange={setSegment} />

      <View>
        {status === 'error' ? (
          <ErrorState onRetry={reload} />
        ) : status === 'loading' ? (
          <View style={styles.list}>
            <RestaurantCardSkeleton />
            <RestaurantCardSkeleton />
            <RestaurantCardSkeleton />
          </View>
        ) : (
          <CrossFade token={segment}>
            {list.length === 0 ? (
              <EmptyState
                icon="restaurant-outline"
                iconLabel="Restaurants"
                title={isNear ? 'No restaurants near you right now' : 'No restaurants available right now'}
                body={isNear ? 'See every hotel restaurant instead.' : 'Refresh in a moment.'}
                action={isNear ? 'In our hotels' : 'Refresh'}
                onAction={isNear ? () => setSegment('inside') : reload}
              />
            ) : (
              <View style={styles.list}>
                {list.map((item, index) => (
                  <Appear key={item.id} index={index}>
                    <RestaurantCard
                      restaurant={item}
                      hasDistance={isNear}
                      onPress={() => open(item, 'details')}
                      onBook={() => open(item, 'form')}
                    />
                  </Appear>
                ))}
              </View>
            )}
          </CrossFade>
        )}
      </View>

      <TableSheet restaurant={restaurant} view={view} onClose={() => setRestaurant(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: layout.gutter, gap: space.s16 },
  list: { gap: layout.listGap },
});
