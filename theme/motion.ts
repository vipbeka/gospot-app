import * as Haptics from 'expo-haptics';
import { Easing as NavigatorEasing } from 'react-native';
import { Easing, ReduceMotion } from 'react-native-reanimated';

const easeOut = Easing.out(Easing.cubic);
const navigatorEaseOut = NavigatorEasing.out(NavigatorEasing.cubic);
const always = ReduceMotion.Never;

const timing = (duration: number) => ({ duration, easing: easeOut, reduceMotion: always });

export const motion = {
  press: { in: timing(120), out: timing(160), scale: 0.97, softScale: 0.99, opacity: 0.9 },
  state: timing(220),
  sheet: { damping: 26, stiffness: 240, mass: 0.9, reduceMotion: always },
  sheetOut: timing(220),
  scrim: timing(220),
  push: { duration: 340, easing: navigatorEaseOut, incoming: 24, outgoing: 8 },
  pop: { duration: 300, easing: navigatorEaseOut },
  tab: { duration: 180, easing: navigatorEaseOut },
  success: { draw: timing(480), pulse: timing(160), scale: 1.04 },
  confirm: { duration: 320, easing: navigatorEaseOut },
  calm: { duration: 160, easing: navigatorEaseOut },
  stagger: { step: 40, cap: 8, rise: 8 },
  sticky: { ...timing(200), rise: 12 },
  toast: { in: timing(220), hold: 1800, out: timing(180), rise: 12, reduceMotion: always },
  collapse: 0.92,
  parallax: 0.5,
  count: { rise: 12 },
  image: 220,
  /** The least time the launch picture stays, so that it never flashes by. */
  launchHold: 900,
  shake: { distance: 4, duration: 240 },
  shimmer: { duration: 1200, easing: Easing.linear, from: 0.6, to: 1, reduceMotion: always },
  caret: { duration: 500, reduceMotion: always },
  reduced: timing(160),
  dismissVelocity: 800,
} as const;

const quiet = (run: () => Promise<void>) => () => {
  run().catch(() => undefined);
};

export const haptics = {
  selection: quiet(() => Haptics.selectionAsync()),
  soft: quiet(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft)),
  light: quiet(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  success: quiet(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  error: quiet(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
} as const;

export type HapticName = keyof typeof haptics;
