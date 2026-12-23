import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { gradients, layout, space } from '../theme';

type Props = {
  /** One line of text, or a title with lines around it. */
  size?: 'line' | 'block';
  children: ReactNode;
};

/** Dark foot of a photograph. It is already dark where the text begins, at every text size, so light text stays readable on any picture. */
export function PhotoFoot({ size = 'line', children }: Props) {
  return (
    <View style={styles.foot}>
      <LinearGradient colors={gradients.photoFade.colors} locations={gradients.photoFade.stops} style={styles.fade} />
      <LinearGradient
        colors={gradients.photoText.colors}
        locations={gradients.photoText.stops}
        style={[styles.text, styles[size]]}
      >
        {children}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  foot: { marginTop: 'auto' },
  fade: { height: space.s64 },
  text: { paddingHorizontal: layout.cardPadding },
  line: { paddingBottom: space.s12 },
  block: { paddingBottom: layout.cardPadding },
});
