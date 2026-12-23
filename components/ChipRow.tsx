import type { ReactNode, RefObject } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewInstance, type ScrollViewProps } from 'react-native';

import { layout, space } from '../theme';

type Props = Pick<ScrollViewProps, 'onLayout' | 'onContentSizeChange'> & {
  children: ReactNode;
  isWrapping?: boolean;
  gap?: 'chips' | 'cards';
  scrollRef?: RefObject<ScrollViewInstance | null>;
};

/** Chips or cards in one scrolling line that bleeds to the screen edges, or wrapping inside the gutter. */
export function ChipRow({ children, isWrapping = false, gap = 'chips', scrollRef, ...scroll }: Props) {
  if (isWrapping) return <View style={styles.wrap}>{children}</View>;
  return (
    <ScrollView
      ref={scrollRef}
      {...scroll}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.bleed}
      contentContainerStyle={[styles.row, gap === 'cards' && styles.cards]}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s8 },
  bleed: { flexGrow: 0 },
  row: { paddingHorizontal: layout.gutter, paddingVertical: space.s4, gap: space.s8 },
  cards: { gap: layout.listGap },
});
