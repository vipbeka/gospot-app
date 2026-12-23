import { StyleSheet, View } from 'react-native';

import type { Review } from '../data/types';
import { dateLong } from '../lib/format';
import { space } from '../theme';
import { RatingBadge } from './RatingBadge';
import { Text, useLineLimit } from './Text';

type Props = { review: Review; /** Two lines on the property page, everything in the sheet. */ isExcerpt?: boolean };

export function ReviewItem({ review, isExcerpt = false }: Props) {
  const excerptLines = useLineLimit(2);

  return (
    <View style={styles.box}>
      <View style={styles.head}>
        <View style={styles.fill}>
          <Text variant="smStrong">{review.author}</Text>
          <Text variant="caption" tone="ink3">
            {dateLong(review.date)}
          </Text>
        </View>
        <RatingBadge score={review.score} />
      </View>
      <Text variant="sm" tone="ink2" numberOfLines={isExcerpt ? excerptLines : undefined}>
        {review.body}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.s8 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.s12 },
  fill: { flex: 1 },
});
