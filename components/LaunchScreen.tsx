import { Image } from 'expo-image';
import { useEffect } from 'react';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { cover, motion } from '../theme';

type Props = { isReady: boolean; onShown: () => void; onGone: () => void };

/**
 * The picture of the native launch screen, kept up until the first screen stands behind it.
 * It has no colour of its own, so the native picture shows through until this one is decoded.
 */
export function LaunchScreen({ isReady, onShown, onGone }: Props) {
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (!isReady) return;
    opacity.value = withTiming(0, motion.state, (isDone) => {
      if (isDone) runOnJS(onGone)();
    });
  }, [isReady, onGone, opacity]);

  const fade = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={[cover, fade]}>
      <Image
        source={require('../assets/brand/splash-screen-en-1290.png')}
        contentFit="cover"
        onLoadEnd={onShown}
        accessible
        accessibilityRole="image"
        accessibilityLabel="GoSpot"
        style={cover}
      />
    </Animated.View>
  );
}
