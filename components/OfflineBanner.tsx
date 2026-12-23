import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  FadeIn,
  FadeOut,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

import { useOnline } from '../lib/mock-api';
import { border, colors, layout, motion, space } from '../theme';
import { IconButton } from './IconButton';
import { Text } from './Text';

type Props = {
  top: number;
  /** Buttons that float over a photograph need clear room until the page has scrolled this far. */
  floating?: { scrollY: SharedValue<number>; until: number };
};

/** Overlays the content under the navigation bar, so nothing moves when the connection drops. */
export function OfflineBanner({ top, floating }: Props) {
  const isOnline = useOnline();
  const [isDismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (isOnline) setDismissed(false);
  }, [isOnline]);

  const lowered = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: floating
          ? interpolate(floating.scrollY.value, [0, floating.until], [space.s20, 0], Extrapolation.CLAMP)
          : 0,
      },
    ],
  }));

  if (isOnline || isDismissed) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(motion.state.duration)}
      exiting={FadeOut.duration(motion.state.duration)}
      style={[styles.banner, { top }, lowered]}
    >
      <View style={styles.text}>
        <Text variant="caption" tone="ink2" numberOfLines={2} accessibilityRole="alert">
          You are offline. Showing saved information.
        </Text>
      </View>
      <IconButton name="close-outline" label="Hide this notice" onPress={() => setDismissed(true)} style={styles.close} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    start: 0,
    end: 0,
    minHeight: layout.chip,
    paddingStart: layout.gutter,
    paddingEnd: space.s8,
    backgroundColor: colors.sandDeep,
    borderBottomWidth: border.line,
    borderBottomColor: colors.line,
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: { flex: 1 },
  close: { height: layout.chip },
});
