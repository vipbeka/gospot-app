import { useFonts } from 'expo-font';
import { LocaleProvider, SplashScreen, useGlobalSearchParams } from 'expo-router';
import { Stack, type StackNavigationOptions } from 'expo-router/js-stack';
import { useCallback, useEffect, useState } from 'react';
import { Animated, StatusBar, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useReducedMotion } from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { LaunchScreen } from '../components/LaunchScreen';
import { simulate, type Simulation } from '../lib/mock-api';
import { enforceLtr } from '../lib/rtl';
import { hydrate } from '../lib/storage';
import { colors, fontFiles, motion } from '../theme';

export const unstable_settings = { anchor: '(tabs)' };

SplashScreen.preventAutoHideAsync();

type RouteProps = { route: { params?: object } };
type Interpolator = NonNullable<StackNavigationOptions['cardStyleInterpolator']>;

const slideFromEnd: Interpolator = ({ current, next, inverted }) => {
  const arriving = current.progress.interpolate({ inputRange: [0, 1], outputRange: [motion.push.incoming, 0] });
  const leaving = next?.progress.interpolate({ inputRange: [0, 1], outputRange: [0, -motion.push.outgoing] });
  const offset = leaving ? Animated.add(arriving, leaving) : arriving;
  return {
    cardStyle: {
      opacity: current.progress,
      transform: [{ translateX: Animated.multiply(offset, inverted) }],
    },
  };
};

const fade: Interpolator = ({ current }) => ({ cardStyle: { opacity: current.progress } });

const timed = ({ duration, easing }: { duration: number; easing: (value: number) => number }) =>
  ({ animation: 'timing', config: { duration, easing } }) as const;

const transitions = {
  push: { cardStyleInterpolator: slideFromEnd, transitionSpec: { open: timed(motion.push), close: timed(motion.pop) } },
  confirm: { cardStyleInterpolator: fade, transitionSpec: { open: timed(motion.confirm), close: timed(motion.pop) } },
  calm: { cardStyleInterpolator: fade, transitionSpec: { open: timed(motion.calm), close: timed(motion.calm) } },
} satisfies Record<string, StackNavigationOptions>;

const has = (params: object | undefined, name: string) => params !== undefined && name in params;

const simulations: Simulation[] = ['error', 'empty', 'offline', 'photos'];

export default function RootLayout() {
  const isReduced = useReducedMotion();
  const [hasFonts, fontError] = useFonts(fontFiles);
  const [isRestored, setRestored] = useState(false);
  const [isHeld, setHeld] = useState(true);
  const [isLaunching, setLaunching] = useState(true);
  const { simulate: requested } = useGlobalSearchParams<{ simulate?: string }>();

  useEffect(() => {
    hydrate()
      .then(enforceLtr)
      .finally(() => setRestored(true));
    const hold = setTimeout(() => setHeld(false), motion.launchHold);
    return () => clearTimeout(hold);
  }, []);

  useEffect(() => {
    const mode = simulations.find((item) => item === requested);
    if (mode) simulate(mode);
  }, [requested]);

  const showLaunch = useCallback(() => {
    SplashScreen.hideAsync();
  }, []);
  const endLaunch = useCallback(() => setLaunching(false), []);

  if (fontError) throw fontError;

  const isReady = hasFonts && isRestored && !isHeld;
  const push = isReduced ? transitions.calm : transitions.push;
  const confirm = isReduced ? transitions.calm : transitions.confirm;

  return (
    <GestureHandlerRootView style={[styles.root, !isLaunching && styles.page]}>
      <StatusBar barStyle="light-content" />
      {isReady ? (
        <SafeAreaProvider>
          <LocaleProvider direction="ltr">
            <Stack
              screenOptions={{
                headerShown: false,
                animation: 'default',
                cardStyle: { backgroundColor: colors.sand },
                ...push,
              }}
            >
              <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
              <Stack.Screen name="(auth)/welcome" options={{ gestureEnabled: false }} />
              <Stack.Screen
                name="search"
                options={{
                  presentation: 'transparentModal',
                  animation: 'none',
                  gestureEnabled: false,
                  cardStyle: { backgroundColor: colors.clear },
                }}
              />
              <Stack.Screen
                name="(auth)/profile"
                options={({ route }: RouteProps) => (has(route.params, 'edit') ? {} : { gestureEnabled: false })}
              />
              <Stack.Screen
                name="checkout"
                options={({ route }: RouteProps) =>
                  has(route.params, 'ref') ? { ...confirm, gestureEnabled: false } : {}
                }
              />
            </Stack>
          </LocaleProvider>
        </SafeAreaProvider>
      ) : null}
      {isLaunching ? <LaunchScreen isReady={isReady} onShown={showLaunch} onGone={endLaunch} /> : null}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, direction: 'ltr' },
  page: { backgroundColor: colors.sand },
});
