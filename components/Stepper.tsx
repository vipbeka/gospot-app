import { StyleSheet, View } from 'react-native';

import { layout, space } from '../theme';
import { IconButton } from './IconButton';
import { Text } from './Text';

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
};

export function Stepper({ label, value, min, max, onChange }: Props) {
  return (
    <View style={styles.row}>
      <Text variant="body" style={styles.label}>
        {label}
      </Text>
      <View style={styles.controls}>
        <IconButton
          name="remove-outline"
          label={`Fewer ${label.toLowerCase()}`}
          surface="ring"
          haptic="selection"
          isRepeatable
          isDisabled={value <= min}
          onPress={() => onChange(value - 1)}
        />
        <Text
          variant="bodyStrong"
          align="center"
          tabular
          accessibilityLabel={`${label}: ${value}`}
          accessibilityLiveRegion="polite"
          style={styles.value}
        >
          {value}
        </Text>
        <IconButton
          name="add-outline"
          label={`More ${label.toLowerCase()}`}
          surface="ring"
          haptic="selection"
          isRepeatable
          isDisabled={value >= max}
          onPress={() => onChange(value + 1)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: layout.button, flexDirection: 'row', alignItems: 'center', gap: space.s16 },
  label: { flex: 1 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: space.s8 },
  value: { minWidth: space.s32 },
});
