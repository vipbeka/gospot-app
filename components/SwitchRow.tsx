import { StyleSheet, Switch, View } from 'react-native';

import { colors, layout, space } from '../theme';
import { Pressable } from './Pressable';
import { Text } from './Text';

type Props = { label: string; note: string; isOn: boolean; onChange: (isOn: boolean) => void };

/** The whole row is the switch, so the target is as wide as the card. */
export function SwitchRow({ label, note, isOn, onChange }: Props) {
  return (
    <Pressable
      role="switch"
      label={`${label}, ${note}`}
      state={{ checked: isOn }}
      haptic="selection"
      isRepeatable
      onPress={() => onChange(!isOn)}
      style={styles.row}
    >
      <View style={styles.text}>
        <Text variant="body">{label}</Text>
        <Text variant="caption" tone="ink2">
          {note}
        </Text>
      </View>
      <View style={styles.control}>
        <Switch
          value={isOn}
          trackColor={{ true: colors.night, false: colors.line }}
          thumbColor={colors.card}
          ios_backgroundColor={colors.line}
          accessible={false}
        />
      </View>
    </Pressable>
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
  text: { flex: 1 },
  control: { pointerEvents: 'none' },
});
