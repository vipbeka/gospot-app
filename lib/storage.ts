import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { defaultFavourites, defaultPreferences, defaultProfile } from '../data/account';
import { defaultRecents, defaultStay, memberBookings } from '../data/bookings';
import type {
  Booking,
  Preferences,
  Profile,
  RateId,
  Session,
  Stay,
  TripExtra,
} from '../data/types';

type Persisted = {
  session: Session | null;
  profile: Profile;
  favourites: string[];
  recents: string[];
  bookings: Booking[];
  extras: TripExtra[];
  preferences: Preferences;
  readAlerts: string[];
};

type Transient = {
  stay: Stay;
  selection: { propertyId: string; roomId: string; rateId: RateId } | null;
};

export type State = Persisted & Transient;

const emptyProfile: Profile = { name: '', phone: '', email: '', city: '', interests: [] };

const initialPersisted: Persisted = {
  session: null,
  profile: emptyProfile,
  favourites: [],
  recents: defaultRecents,
  bookings: [],
  extras: [],
  preferences: defaultPreferences,
  readAlerts: [],
};

const initialTransient: Transient = {
  stay: defaultStay,
  selection: null,
};

const storageKey = (name: string) => `gospot.${name}`;
const persistedNames = Object.keys(initialPersisted) as (keyof Persisted)[];

let state: State = { ...initialPersisted, ...initialTransient };
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const getState = () => state;

export function useStore<T>(select: (current: State) => T): T {
  const read = () => select(state);
  return useSyncExternalStore(subscribe, read, read);
}

export function setState(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

const write = (patch: Partial<Persisted>) =>
  AsyncStorage.multiSet(
    Object.entries(patch).map(([name, value]) => [storageKey(name), JSON.stringify(value)]),
  );

/** Writes to disk, then updates memory. When the device refuses the write, nothing changes and it rejects. */
export async function save(patch: Partial<Persisted>): Promise<void> {
  await write(patch);
  setState(patch);
}

/** Updates memory at once. A refused write only means the change is gone after the app closes. */
export const saveQuietly = (patch: Partial<Persisted>) => {
  setState(patch);
  write(patch).catch(() => undefined);
};

/** Reads the saved state. Resolves to true when this device has never opened the app. */
export async function hydrate(): Promise<boolean> {
  try {
    const launched = await AsyncStorage.getItem(storageKey('launched'));
    const rows = await AsyncStorage.multiGet(persistedNames.map(storageKey));
    const patch: Record<string, unknown> = {};
    rows.forEach(([, raw], index) => {
      if (raw !== null) patch[persistedNames[index]] = JSON.parse(raw);
    });
    setState(patch as Partial<Persisted>);
    if (launched === null) await AsyncStorage.setItem(storageKey('launched'), '1');
    return launched === null;
  } catch {
    return false;
  }
}

export function signInAsGuest() {
  saveQuietly({ session: { kind: 'guest', profileComplete: false } });
}

export function signInAsMember(phone: string) {
  const returning = state.session?.kind === 'member';
  const guestBookings = returning ? [] : state.bookings;
  saveQuietly({
    session: { kind: 'member', profileComplete: state.session?.profileComplete ?? false },
    profile: { ...state.profile, phone },
    favourites: returning ? state.favourites : [...new Set([...defaultFavourites, ...state.favourites])],
    bookings: returning ? state.bookings : [...guestBookings, ...memberBookings],
  });
}

export function signOut() {
  setState({ ...initialPersisted, ...initialTransient });
  AsyncStorage.multiRemove(persistedNames.map(storageKey)).catch(() => undefined);
}

export const isMember = (current: State) => current.session?.kind === 'member';

export const displayName = (current: State) => {
  if (current.profile.name) return current.profile.name;
  return isMember(current) ? defaultProfile.name : '';
};

export function toggleFavourite(propertyId: string): boolean {
  const isSaved = state.favourites.includes(propertyId);
  saveQuietly({
    favourites: isSaved
      ? state.favourites.filter((id) => id !== propertyId)
      : [propertyId, ...state.favourites],
  });
  return !isSaved;
}

export function rememberCity(city: string) {
  saveQuietly({ recents: [city, ...state.recents.filter((item) => item !== city)].slice(0, 3) });
}
