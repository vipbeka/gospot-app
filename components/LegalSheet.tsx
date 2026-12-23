import { StyleSheet, View } from 'react-native';

import { legal, type LegalId } from '../data/account';
import { layout, space } from '../theme';
import { Sheet, useRetained } from './Sheet';
import { Text } from './Text';

export function LegalText({ id }: { id: LegalId }) {
  return (
    <View style={styles.box}>
      {legal[id].paragraphs.map((paragraph) => (
        <Text key={paragraph} variant="body" tone="ink2">
          {paragraph}
        </Text>
      ))}
    </View>
  );
}

export function LegalSheet({ id, onClose }: { id: LegalId | null; onClose: () => void }) {
  const { item, release } = useRetained(id);
  if (!item) return null;
  return (
    <Sheet isOpen={id !== null} onClose={onClose} onClosed={release} title={legal[item].title} detent="medium">
      <LegalText id={item} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  box: { paddingHorizontal: layout.gutter, paddingTop: space.s8, gap: space.s12 },
});
