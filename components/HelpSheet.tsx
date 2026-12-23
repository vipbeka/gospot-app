import { Linking, StyleSheet, View } from 'react-native';

import { questions, support } from '../data/account';
import { whole } from '../lib/rtl';
import { layout, space } from '../theme';
import { ListRow } from './ListRow';
import { QuestionRow } from './QuestionRow';
import { RowGroup } from './RowGroup';
import { Sheet } from './Sheet';
import { Text } from './Text';
import { showToast } from './Toast';

type Props = { isOpen: boolean; onClose: () => void };

export function HelpSheet({ isOpen, onClose }: Props) {
  const open = (url: string) => {
    Linking.openURL(url).catch(() => {
      onClose();
      showToast(`Call ${whole(support.phone)} from your phone`);
    });
  };

  return (
    <Sheet isOpen={isOpen} onClose={onClose} title="Help and support">
      <View style={styles.box}>
        <RowGroup>
          <ListRow
            icon="call-outline"
            label="Call us"
            value={whole(support.phone)}
            onPress={() => open(`tel:${support.dial}`)}
          />
          <ListRow
            icon="chatbubble-ellipses-outline"
            label="WhatsApp"
            value={whole(support.phone)}
            onPress={() => open(`https://wa.me/${support.whatsapp}`)}
          />
        </RowGroup>
        <Text variant="h3" accessibilityRole="header" style={styles.title}>
          Common questions
        </Text>
        <RowGroup>
          {questions.map((item) => (
            <QuestionRow key={item.id} item={item} />
          ))}
        </RowGroup>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  box: { paddingTop: space.s8, paddingHorizontal: layout.gutter },
  title: { marginTop: space.s24, marginBottom: space.s12 },
});
