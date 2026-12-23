import { StyleSheet, View } from 'react-native';

import { border, colors, mark, radius } from '../theme';
import { Icon } from './Icon';

/** The box alone. The row that owns it carries the role, the label and the press. */
export function Checkbox({ isChecked }: { isChecked: boolean }) {
  return (
    <View style={[styles.box, isChecked && styles.checked]}>
      {isChecked ? <Icon name="checkmark-outline" label="Ticked" tone="onNight" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: mark.checkbox,
    height: mark.checkbox,
    borderRadius: radius.badge / 2 + border.line,
    borderWidth: border.focus,
    borderColor: colors.ink3,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  checked: { backgroundColor: colors.night, borderColor: colors.night },
});
