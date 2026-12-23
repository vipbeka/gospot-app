import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import {
  StyleSheet,
  useWindowDimensions,
  View,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors, cover, gradients, maxFontScale, motion, radius as radii, type, type TypeName } from '../theme';

type Props = {
  width?: DimensionValue;
  height?: DimensionValue;
  /** Takes the room of one line of this text style, so the text replaces it without a shift. */
  line?: TypeName;
  /** The lines of text a block holds and the space around them. It grows with them; the height is its least. */
  holds?: readonly TypeName[];
  around?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
};

export function Skeleton({
  width = '100%',
  height,
  line,
  holds,
  around = 0,
  radius = radii.badge,
  style,
}: Props) {
  const { fontScale } = useWindowDimensions();
  const scale = Math.min(fontScale, maxFontScale);

  if (!line) {
    const least = typeof height === 'number' ? height : 0;
    const grown = holds?.reduce((sum, name) => sum + type[name].lineHeight * scale, around);
    return <Block style={[{ width, height: grown ? Math.max(least, grown) : height, borderRadius: radius }, style]} />;
  }

  const { fontSize, lineHeight } = type[line];
  return (
    <View style={[styles.line, { height: lineHeight * scale }, style]}>
      <Block style={{ width, height: fontSize * scale, borderRadius: radius }} />
    </View>
  );
}

function Block({ style }: { style: StyleProp<ViewStyle> }) {
  const isReduced = useReducedMotion();
  const sweep = useSharedValue(0);

  useEffect(() => {
    if (isReduced) return;
    sweep.value = 0;
    sweep.value = withRepeat(withTiming(1, motion.shimmer), -1, false, undefined, motion.shimmer.reduceMotion);
  }, [isReduced, sweep]);

  const band = useAnimatedStyle(() => ({
    transform: [{ translateX: `${sweep.value * 200 - 100}%` }],
  }));

  return (
    <View
      style={[styles.block, style]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {!isReduced && (
        <Animated.View style={[cover, band]}>
          <LinearGradient
            colors={gradients.shimmer.colors}
            locations={gradients.shimmer.stops}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={cover}
          />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { justifyContent: 'center' },
  block: { backgroundColor: colors.sandDeep, overflow: 'hidden' },
});
