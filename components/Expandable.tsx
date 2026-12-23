import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, gradients, space } from '../theme';
import { Pressable } from './Pressable';
import { Text } from './Text';

const LINES = 3;

type Props = { children: string; isOpen: boolean; onOpen: () => void };

/** Three lines that end in "More" when there is more to read. */
export function Expandable({ children, isOpen, onOpen }: Props) {
  const [heights, setHeights] = useState({ short: 0, full: 0 });
  const hasMore = heights.full > heights.short + 1;

  return (
    <View>
      <Text
        variant="body"
        tone="ink2"
        numberOfLines={isOpen ? undefined : LINES}
        onLayout={({ nativeEvent: { layout } }) => {
          if (!isOpen) setHeights((current) => ({ ...current, short: layout.height }));
        }}
      >
        {children}
      </Text>
      <Text
        variant="body"
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        onLayout={({ nativeEvent: { layout } }) => setHeights((current) => ({ ...current, full: layout.height }))}
        style={styles.ruler}
      >
        {children}
      </Text>
      {hasMore && !isOpen ? (
        <View style={styles.more}>
          <LinearGradient
            colors={gradients.fadeToPage.colors}
            locations={gradients.fadeToPage.stops}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.fade}
          />
          <Pressable label="More of the description" onPress={onOpen} style={styles.button}>
            <Text variant="bodyStrong" tone="night">
              More
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  ruler: { position: 'absolute', top: 0, start: 0, end: 0, opacity: 0, pointerEvents: 'none' },
  more: { position: 'absolute', bottom: 0, end: 0, flexDirection: 'row' },
  fade: { width: space.s40 },
  button: { paddingStart: space.s4, backgroundColor: colors.sand },
});
