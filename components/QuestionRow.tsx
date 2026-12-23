import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Question } from '../data/types';
import { layout, space } from '../theme';
import { Appear } from './Appear';
import { Icon } from './Icon';
import { Pressable } from './Pressable';
import { Text } from './Text';

export function QuestionRow({ item }: { item: Question }) {
  const [isOpen, setOpen] = useState(false);
  return (
    <View>
      <Pressable
        label={item.question}
        state={{ expanded: isOpen }}
        isRepeatable
        onPress={() => setOpen(!isOpen)}
        style={styles.row}
      >
        <Text variant="body" style={styles.fill}>
          {item.question}
        </Text>
        <Icon
          name={isOpen ? 'chevron-up-outline' : 'chevron-down-outline'}
          label={isOpen ? 'Hide the answer' : 'Show the answer'}
          tone="ink3"
        />
      </Pressable>
      {isOpen ? (
        <Appear index={0} style={styles.answer}>
          <Text variant="sm" tone="ink2">
            {item.answer}
          </Text>
        </Appear>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: layout.button,
    paddingVertical: space.s12,
    paddingHorizontal: layout.cardPadding,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s12,
  },
  fill: { flex: 1 },
  answer: { paddingHorizontal: layout.cardPadding, paddingBottom: layout.cardPadding },
});
