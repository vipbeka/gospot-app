import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { IconName } from '../data/types';
import { border, colors, layout, radius, shadow, space, type ColorName, type HapticName } from '../theme';
import { Icon } from './Icon';
import { Pressable, type PressableProps } from './Pressable';

type Props = Pick<PressableProps, 'state' | 'isRepeatable'> & {
  name: IconName;
  label: string;
  onPress: () => void;
  tone?: ColorName;
  /** plain: bare glyph · floating: white circle over a photograph · active: the same circle switched on · ring: outlined, for steppers. */
  surface?: 'plain' | 'floating' | 'active' | 'ring';
  haptic?: HapticName;
  isDisabled?: boolean;
  hasDot?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function IconButton({
  name,
  label,
  onPress,
  tone = 'ink',
  surface = 'plain',
  haptic,
  isDisabled,
  hasDot = false,
  style,
  ...rest
}: Props) {
  return (
    <Pressable
      label={label}
      onPress={onPress}
      haptic={haptic}
      isDisabled={isDisabled}
      style={[styles.base, styles[surface], style]}
      {...rest}
    >
      <Icon name={name} label={label} tone={isDisabled ? 'ink3' : surface === 'active' ? 'night' : tone} />
      {hasDot && <View style={styles.dot} />}
    </Pressable>
  );
}

const circle = { width: space.s40, height: space.s40, ...shadow.card };

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center', borderRadius: radius.chip },
  plain: { width: layout.hit, height: layout.hit },
  floating: { ...circle, backgroundColor: colors.card },
  active: { ...circle, backgroundColor: colors.coral },
  ring: {
    width: layout.chip,
    height: layout.chip,
    borderWidth: border.line,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  dot: {
    position: 'absolute',
    top: space.s12,
    end: space.s12,
    width: layout.dot,
    height: layout.dot,
    borderRadius: radius.chip,
    backgroundColor: colors.coral,
  },
});
