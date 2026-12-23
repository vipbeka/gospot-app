import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, gradients, layout, space } from '../theme';
import { Pattern } from './Pattern';

type Props = {
  children: ReactNode;
  /** night: quiet, behind a title · full: two rows of tiles in all five colours. */
  pattern?: 'night' | 'full';
  /** How far the page climbs onto the band. */
  overlap: number;
};

/** The band of the identity at the top of a page. */
export function Masthead({ children, pattern = 'night', overlap }: Props) {
  if (pattern === 'full') {
    return (
      <View style={[styles.band, styles.tiles]}>
        <Pattern name="full" />
        {children}
      </View>
    );
  }

  return (
    <View style={[styles.band, styles.titled, { paddingBottom: overlap + space.s20 }]}>
      <Pattern name="night" />
      <LinearGradient colors={gradients.masthead.colors} locations={gradients.masthead.stops} style={styles.fade} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  band: { backgroundColor: colors.night, overflow: 'hidden' },
  titled: { paddingTop: space.s8, paddingHorizontal: layout.gutter },
  /** Eight tiles across and two down, less a hair, so the row below never shows. */
  tiles: { aspectRatio: 8 / 1.98 },
  fade: { position: 'absolute', top: 0, start: 0, end: 0, height: space.s64 },
});
