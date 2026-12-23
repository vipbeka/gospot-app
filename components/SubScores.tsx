import { StyleSheet, useWindowDimensions, View } from 'react-native';

import type { SubScores as Scores } from '../data/types';
import { colors, mark, maxFontScale, radius, space } from '../theme';
import { Text } from './Text';

const labels: [keyof Scores, string][] = [
  ['cleanliness', 'Cleanliness'],
  ['location', 'Location'],
  ['staff', 'Staff'],
  ['value', 'Value'],
];

export function SubScores({ scores }: { scores: Scores }) {
  const { fontScale } = useWindowDimensions();
  /** One width for the four names, so the four tracks start on one line. */
  const label = { width: (space.s64 + space.s12) * Math.min(fontScale, maxFontScale) };

  return (
    <View style={styles.list}>
      {labels.map(([key, name]) => (
        <View key={key} style={styles.row} accessible accessibilityLabel={`${name}: ${scores[key].toFixed(1)} out of 10`}>
          <Text variant="sm" tone="ink2" style={label}>
            {name}
          </Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${scores[key] * 10}%` }]} />
          </View>
          <Text variant="smStrong" align="end" tabular style={styles.value}>
            {scores[key].toFixed(1)}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.s8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.s12 },
  track: {
    flex: 1,
    height: mark.bar,
    borderRadius: radius.chip,
    backgroundColor: colors.sandDeep,
    overflow: 'hidden',
  },
  fill: { height: mark.bar, borderRadius: radius.chip, backgroundColor: colors.night },
  value: { minWidth: space.s32 },
});
