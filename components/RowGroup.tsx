import { Children, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { colors } from '../theme';
import { Card } from './Card';
import { Divider } from './Divider';
import { Reflow } from './Reflow';

/** Rows of one card, with a hairline between them. */
export function RowGroup({ children }: { children: ReactNode }) {
  return (
    <Card>
      {Children.toArray(children).map((row, index) => (
        <Reflow key={index} style={styles.row}>
          {index > 0 ? <Divider isInset /> : null}
          {row}
        </Reflow>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { backgroundColor: colors.card },
});
