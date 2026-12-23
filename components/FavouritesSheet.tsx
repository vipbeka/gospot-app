import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { getFavourites, useLoad } from '../lib/mock-api';
import { layout, media, radius, space } from '../theme';
import { Appear } from './Appear';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { Icon } from './Icon';
import { PropertyRow } from './PropertyRow';
import { Sheet } from './Sheet';
import { Skeleton } from './Skeleton';

type Props = { isOpen: boolean; onClose: () => void };

export function FavouritesSheet({ isOpen, onClose }: Props) {
  return (
    <Sheet isOpen={isOpen} onClose={onClose} title="Favourites" detent="medium">
      <Favourites onLeave={onClose} />
    </Sheet>
  );
}

function Favourites({ onLeave }: { onLeave: () => void }) {
  const { status, data, reload } = useLoad(getFavourites, 'favourites');

  if (status === 'error') return <ErrorState onRetry={reload} />;
  if (!data) {
    return (
      <View style={styles.list}>
        <Skeleton height={media.mini} radius={radius.thumb} />
        <Skeleton height={media.mini} radius={radius.thumb} />
      </View>
    );
  }
  if (data.length === 0) {
    return (
      <EmptyState
        icon="heart-outline"
        iconLabel="Favourites"
        title="You have not saved a stay yet"
        body="Tap the heart on any stay to find it here."
        action="Browse stays"
        onAction={() => {
          onLeave();
          router.push('/results');
        }}
      />
    );
  }
  return (
    <View style={styles.list}>
      {data.map((property, index) => (
        <Appear key={property.id} index={index}>
          <PropertyRow
            property={property}
            end={<Icon name="chevron-forward-outline" label="Open" tone="ink3" />}
            onPress={() => {
              onLeave();
              router.push(`/property/${property.id}`);
            }}
          />
        </Appear>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingTop: space.s8, paddingHorizontal: layout.gutter, gap: space.s16 },
});
