import { StyleSheet, View } from 'react-native';

import { border, colors, layout, radius, space } from '../theme';
import { Pressable } from './Pressable';
import { Text } from './Text';

type Props<T extends string> = {
  options: { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

export function Segmented<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View style={styles.track} accessibilityRole="tablist">
      {options.map((option) => {
        const isActive = option.id === value;
        return (
          <Pressable
            key={option.id}
            role="tab"
            label={option.label}
            state={{ selected: isActive }}
            haptic="selection"
            isRepeatable
            onPress={() => onChange(option.id)}
            style={[styles.option, isActive && styles.active]}
          >
            <Text variant={isActive ? 'smStrong' : 'sm'} tone={isActive ? 'night' : 'ink2'} align="center">
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    minHeight: layout.chip,
    padding: space.s4,
    borderRadius: radius.chip,
    backgroundColor: colors.sandDeep,
    flexDirection: 'row',
  },
  option: {
    flex: 1,
    borderRadius: radius.chip,
    borderWidth: border.line,
    borderColor: colors.clear,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: { backgroundColor: colors.card, borderColor: colors.line },
});
