import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { motion } from '../theme';

const Swapped = createContext(false);

/** True inside content that replaced other content. It is fading in as a whole, so its items stay still. */
export const useSwapped = () => useContext(Swapped);

type Layer = { token: string; children: ReactNode };

type Props = Layer & {
  /** Distance the content travels upwards while it changes. */
  rise?: number;
  style?: StyleProp<ViewStyle>;
};

/** Fades the old content out over the new whenever the token changes. */
export function CrossFade({ token, children, rise = 0, style }: Props) {
  const latest = useRef<Layer>({ token, children });
  const [shown, setShown] = useState(token);
  const [leaving, setLeaving] = useState<Layer | null>(null);
  const [hasSwapped, setSwapped] = useState(false);

  if (token !== shown) {
    setShown(token);
    setLeaving(latest.current);
    setSwapped(true);
  }

  useEffect(() => {
    latest.current = { token, children };
  });

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => setLeaving(null), motion.state.duration);
    return () => clearTimeout(timer);
  }, [leaving]);

  return (
    <Swapped.Provider value={hasSwapped}>
      <View>
        {leaving && leaving.token !== token ? (
          <Fading key={leaving.token} isLeaving rise={rise} style={style}>
            {leaving.children}
          </Fading>
        ) : null}
        <Fading key={token} isStill={!hasSwapped} rise={rise} style={style}>
          {children}
        </Fading>
      </View>
    </Swapped.Provider>
  );
}

type FadingProps = {
  isLeaving?: boolean;
  isStill?: boolean;
  rise: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

function Fading({ isLeaving = false, isStill = false, rise, children, style }: FadingProps) {
  const isReduced = useReducedMotion();
  const position = useSharedValue(isStill ? 0 : 1);

  useEffect(() => {
    position.value = withTiming(isLeaving ? -1 : 0, isReduced ? motion.reduced : motion.state);
  }, [isLeaving, isReduced, position]);

  const animated = useAnimatedStyle(() => ({
    opacity: 1 - Math.abs(position.value),
    transform: [{ translateY: isReduced ? 0 : position.value * rise }],
  }));

  return (
    <Animated.View
      style={[style, isLeaving && styles.leaving, animated]}
      pointerEvents={isLeaving ? 'none' : 'auto'}
      accessibilityElementsHidden={isLeaving}
      importantForAccessibility={isLeaving ? 'no-hide-descendants' : 'auto'}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  leaving: { position: 'absolute', top: 0, start: 0, end: 0 },
});
