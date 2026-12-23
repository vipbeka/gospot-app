import { StyleSheet, View } from 'react-native';

import { colors, mark, radius, space } from '../theme';
import { Text } from './Text';

type Props = { score: number; size?: 'regular' | 'large' };

export function RatingBadge({ score, size = 'regular' }: Props) {
  const isLarge = size === 'large';
  const label = score.toFixed(1);

  return (
    <View style={[styles.badge, isLarge && styles.large]} accessible accessibilityLabel={`Rated ${label} out of 10`}>
      <Text variant={isLarge ? 'h3' : 'smStrong'} tone="night" align="center" tabular>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    minWidth: mark.badge.width,
    minHeight: mark.badge.height,
    paddingHorizontal: space.s4,
    borderRadius: radius.badge,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  large: { minWidth: space.s48, minHeight: space.s40, paddingHorizontal: space.s8 },
});
