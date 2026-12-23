import { reloadAppAsync } from 'expo';
import { I18nManager, Platform } from 'react-native';

/**
 * The interface is English, so it reads left to right on every phone, also where the system language does not.
 * The flag is read when the app starts, so a first launch that begins mirrored reloads once.
 */
export async function enforceLtr(isFirstLaunch: boolean): Promise<void> {
  if (Platform.OS === 'web') return;
  I18nManager.allowRTL(false);
  I18nManager.forceRTL(false);
  if (I18nManager.isRTL && isFirstLaunch) await reloadAppAsync('direction');
}

/** Keeps a phone number, an address or a reference on one line. */
export const whole = (text: string) => text.replace(/ /g, '\u00A0').replace(/-/g, '-\u2060');

const plurals = {
  night: 'nights',
  adult: 'adults',
  child: 'children',
  room: 'rooms',
  guest: 'guests',
  person: 'people',
  star: 'stars',
  stay: 'stays',
  review: 'reviews',
  minute: 'minutes',
  hour: 'hours',
  day: 'days',
} as const;

export const count = (value: number, noun: keyof typeof plurals) =>
  `${value}\u00A0${value === 1 ? noun : plurals[noun]}`;
