import { StyleSheet, View } from 'react-native';

import { ratingWord } from '../data/properties';
import type { Property } from '../data/types';
import { getReviews, useLoad } from '../lib/mock-api';
import { count } from '../lib/rtl';
import { layout, media, space } from '../theme';
import { Appear } from './Appear';
import { Divider } from './Divider';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { ReviewItem } from './ReviewItem';
import { Sheet, useRetained } from './Sheet';
import { Skeleton } from './Skeleton';
import { SubScores } from './SubScores';
import { Text } from './Text';

type Props = { property: Property | null; onClose: () => void };

export function ReviewsSheet({ property, onClose }: Props) {
  const { item, release } = useRetained(property);
  if (!item) return null;
  return (
    <Sheet isOpen={property !== null} onClose={onClose} onClosed={release} title="Reviews">
      <Reviews property={item} onClose={onClose} />
    </Sheet>
  );
}

function Reviews({ property, onClose }: { property: Property; onClose: () => void }) {
  const { status, data, reload } = useLoad(() => getReviews(property.id), property.id);

  if (status === 'error') return <ErrorState onRetry={reload} />;
  if (status === 'loading' || !data) return <ReviewsSkeleton />;
  if (data.length === 0) {
    return (
      <EmptyState
        icon="chatbubble-ellipses-outline"
        iconLabel="Reviews"
        title="No written reviews yet"
        body="Reviews appear here after guests have stayed."
        action="Close"
        onAction={onClose}
      />
    );
  }

  return (
    <View style={styles.box}>
      <View style={styles.score}>
        <Text variant="h1" tabular>
          {property.score.toFixed(1)}
        </Text>
        <View style={styles.fill}>
          <Text variant="bodyStrong">{ratingWord(property.score)}</Text>
          <Text variant="caption" tone="ink3">
            {count(property.reviewCount, 'review')}
          </Text>
        </View>
      </View>
      <SubScores scores={property.subScores} />
      <Text variant="caption" tone="ink3">
        {`Latest ${count(data.length, 'review')}`}
      </Text>
      {data.map((review, index) => (
        <Appear key={review.id} index={index} style={styles.item}>
          {index > 0 ? <Divider /> : null}
          <ReviewItem review={review} />
        </Appear>
      ))}
    </View>
  );
}

function ReviewsSkeleton() {
  return (
    <View style={styles.box}>
      <Skeleton width={media.stay} height={space.s40} />
      <Skeleton height={media.dining} />
      <Skeleton height={media.hero / 2} />
      <Skeleton height={media.hero / 2} />
      <Skeleton height={media.hero / 2} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingHorizontal: layout.gutter, paddingTop: space.s8, gap: space.s16 },
  score: { flexDirection: 'row', alignItems: 'center', gap: space.s16 },
  fill: { flex: 1 },
  item: { gap: space.s16 },
});
