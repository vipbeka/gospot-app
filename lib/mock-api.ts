import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { flagshipRef, memberBookings } from '../data/bookings';
import { restaurants, tableSlots } from '../data/dining';
import { experiences } from '../data/experiences';
import { properties, propertyById, regionOf } from '../data/properties';
import type {
  Booking,
  Day,
  Experience,
  Filters,
  Property,
  Profile,
  Restaurant,
  Review,
  SortKey,
  Stay,
  TripExtra,
} from '../data/types';
import { getState, save } from './storage';

/* Clock: the catalogue, the stay and its deadlines are fixtures, so the calendar day is one too. */

const TODAY: Day = '2026-12-21';
const DAY_MS = 86_400_000;

export const toDate = (day: Day) => {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date);
};

const toDay = (date: Date): Day =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');

export const today = () => TODAY;

export const addDays = (day: Day, amount: number): Day => {
  const date = toDate(day);
  date.setDate(date.getDate() + amount);
  return toDay(date);
};

export const nightsBetween = (from: Day, to: Day) =>
  Math.round((toDate(to).getTime() - toDate(from).getTime()) / DAY_MS);

export const daysFromToday = (day: Day) => nightsBetween(TODAY, day);

export const isPast = (booking: Pick<Booking, 'end'>) => daysFromToday(booking.end) < 0;

/* Money */

export const TAX_PERCENT = 12;

export function quote(nightly: number, nights: number, rooms: number) {
  const subtotal = nightly * nights * rooms;
  const tax = Math.round((subtotal * TAX_PERCENT) / 100);
  return { subtotal, tax, total: subtotal + tax };
}

/* Cancellation: free until 18:00, two days before arrival. */

export const CANCEL_HOUR = '18:00';

export const cancelDay = (start: Day) => addDays(start, -2);

export function hoursToCancel(start: Day): number {
  const clock = new Date();
  const hoursLeftToday = 18 - clock.getHours() - clock.getMinutes() / 60;
  return Math.floor(daysFromToday(cancelDay(start)) * 24 + hoursLeftToday);
}

/* Transport: latency, plus the failure states a real network would produce. */

export type Simulation = 'error' | 'empty' | 'offline' | 'photos';

let simulation: Simulation | null = null;
const connectionListeners = new Set<() => void>();

export function simulate(next: Simulation | null) {
  simulation = next;
  connectionListeners.forEach((listener) => listener());
}

const watchSimulation = (listener: () => void) => {
  connectionListeners.add(listener);
  return () => {
    connectionListeners.delete(listener);
  };
};

const useSimulation = () =>
  useSyncExternalStore(
    watchSimulation,
    () => simulation,
    () => simulation,
  );

export const useOnline = () => useSimulation() !== 'offline';
export const usePhotosFail = () => useSimulation() === 'photos';

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function respond<T>(delay: number, produce: () => T, empty?: () => T): Promise<T> {
  await wait(delay);
  if (simulation === 'error') throw new Error('unavailable');
  if (simulation === 'empty' && empty) return empty();
  return produce();
}

/** A retry is a fresh request, so a simulated failure ends with it. */
const recover = () => {
  if (simulation === 'error' || simulation === 'empty') simulate(null);
};

type LoadState<T> = { status: 'loading' | 'ready' | 'error'; data: T | null; isRefreshing: boolean };

export function useLoad<T>(load: () => Promise<T>, key: string) {
  const [result, setResult] = useState<LoadState<T>>({ status: 'loading', data: null, isRefreshing: false });
  const latest = useRef(load);
  const ticket = useRef(0);
  latest.current = load;

  const run = useCallback((isRefreshing: boolean) => {
    const mine = ++ticket.current;
    setResult((current) =>
      isRefreshing ? { ...current, isRefreshing: true } : { status: 'loading', data: null, isRefreshing: false },
    );
    latest.current().then(
      (data) => {
        if (mine === ticket.current) setResult({ status: 'ready', data, isRefreshing: false });
      },
      () => {
        if (mine === ticket.current) setResult({ status: 'error', data: null, isRefreshing: false });
      },
    );
  }, []);

  useEffect(() => {
    run(false);
    return () => {
      ticket.current += 1;
    };
  }, [run, key]);

  const reload = useCallback(() => {
    recover();
    run(false);
  }, [run]);
  const refresh = useCallback(() => {
    recover();
    run(true);
  }, [run]);

  return { ...result, reload, refresh };
}

/* Auth */

const ACCEPTED_CODE = '123456';

export async function sendCode(nationalNumber: string): Promise<void> {
  await wait(900);
  if (nationalNumber.endsWith('000')) throw new Error('not-sent');
}

export async function verifyCode(code: string): Promise<boolean> {
  await wait(700);
  return code === ACCEPTED_CODE;
}

export async function saveProfile(profile: Profile, isComplete: boolean): Promise<void> {
  await wait(600);
  const { session } = getState();
  await save({ profile, session: { kind: session?.kind ?? 'member', profileComplete: isComplete } });
}

/* Stays */

const byDistance = (city: string | null) => (a: Property, b: Property) => {
  const rank = (item: Property) => {
    if (item.city === city) return 0;
    return city && regionOf(item.city) === regionOf(city) ? 1 : 2;
  };
  return rank(a) - rank(b);
};

export const recommend = (city: string | null) => [...properties].sort(byDistance(city)).slice(0, 2);

export const getHome = () =>
  respond(
    900,
    () => ({ stays: properties, tables: restaurants.slice(0, 3), trips: experiences.slice(0, 3) }),
    () => ({ stays: [], tables: [], trips: [] }),
  );

export const PAGE_SIZE = 8;

/** A city brings every stay in its region, the city's own first. */
const staysFor = (city: string | null) =>
  properties.filter((item) => !city || regionOf(item.city) === regionOf(city)).sort(byDistance(city));

export const getStays = (stay: Stay) =>
  respond(
    900,
    () => staysFor(stay.city),
    () => [],
  );

export async function getStaysPage(all: Property[], page: number): Promise<Property[]> {
  await wait(700);
  return all.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
}

export const openFilters: Filters = { price: [1500, 10000], stars: [], features: [] };

const isPriceOpen = ({ price }: Filters) => price[0] === openFilters.price[0] && price[1] === openFilters.price[1];

export const activeFilters = (filters: Filters) =>
  filters.stars.length + filters.features.length + (isPriceOpen(filters) ? 0 : 1);

const sorters: Record<SortKey, (a: Property, b: Property) => number> = {
  recommended: () => 0,
  price: (a, b) => a.from - b.from,
  rating: (a, b) => b.score - a.score,
  beach: (a, b) => a.beachMinutes - b.beachMinutes,
};

export const applyFilters = (stays: Property[], filters: Filters, sort: SortKey) =>
  stays
    .filter(
      (item) =>
        item.from >= filters.price[0] &&
        item.from <= filters.price[1] &&
        (filters.stars.length === 0 || filters.stars.includes(item.stars)) &&
        filters.features.every((feature) => item.features.includes(feature)),
    )
    .sort(sorters[sort]);

export const getProperty = (id: string) =>
  respond(
    850,
    () => {
      const property = propertyById(id);
      if (!property) return null;
      const isNear = (item: Experience) => item.propertyId === id || item.city === property.city;
      return {
        property,
        tables: restaurants.filter((item) => item.propertyId === id),
        trips: [...experiences].sort((a, b) => Number(isNear(b)) - Number(isNear(a))).slice(0, 3),
      };
    },
    () => null,
  );

export const getFavourites = () =>
  respond<Property[]>(
    700,
    () => getState().favourites.flatMap((id) => propertyById(id) ?? []),
    () => [],
  );

export const getReviews = (id: string) =>
  respond<Review[]>(
    800,
    () => propertyById(id)?.reviews ?? [],
    () => [],
  );

export const getRooms = (id: string) =>
  respond(
    800,
    () => propertyById(id)?.rooms ?? [],
    () => [],
  );

/* Tables and experiences */

export const getRestaurants = () =>
  respond<Restaurant[]>(
    900,
    () => restaurants,
    () => [],
  );

export const getExperiences = () =>
  respond<Experience[]>(
    900,
    () => experiences,
    () => [],
  );

export const bookableDays = () => [1, 2, 3, 4, 5].map((offset) => addDays(TODAY, offset));

export function takenSlots(restaurantId: string, date: Day): string[] {
  const seed = restaurantId.length + toDate(date).getDate();
  const busy = tableSlots.filter((_, index) => (seed + index * 2) % 5 === 0);
  const mine = getState()
    .extras.filter((item) => item.kind === 'table' && item.itemId === restaurantId && item.date === date)
    .map((item) => item.time);
  return [...busy, ...mine];
}

/** The trip an add-on belongs to: same property first, then the next arrival. */
function tripFor(propertyId: string | null): Booking | undefined {
  const upcoming = getState()
    .bookings.filter((item) => !isPast(item))
    .sort((a, b) => a.start.localeCompare(b.start));
  return upcoming.find((item) => item.propertyId === propertyId) ?? upcoming[0];
}

/** The first bookable day of the trip an add-on would join, or tomorrow. */
export function firstBookableDay(propertyId: string | null): Day {
  const days = bookableDays();
  const trip = tripFor(propertyId);
  return days.find((day) => trip && day >= trip.start && day <= trip.end) ?? days[0];
}

export async function addExtra(
  extra: Omit<TripExtra, 'id' | 'bookingRef'>,
  propertyId: string | null,
): Promise<void> {
  await wait(700);
  const { extras } = getState();
  const id = `${extra.kind}-${extra.itemId}-${extra.date}-${extra.time}`;
  await save({
    extras: [...extras.filter((item) => item.id !== id), { ...extra, id, bookingRef: tripFor(propertyId)?.ref ?? null }],
  });
}

/* Trips */

export const getTrips = () =>
  respond(
    900,
    () => true,
    () => false,
  );

export const getBooking = (ref: string) =>
  respond(
    800,
    () => getState().bookings.some((item) => item.ref === ref),
    () => false,
  );

const isFlagshipStay = (booking: Omit<Booking, 'ref'>) =>
  memberBookings.some(
    (item) =>
      item.ref === flagshipRef &&
      item.propertyId === booking.propertyId &&
      item.roomId === booking.roomId &&
      item.rateId === booking.rateId &&
      item.start === booking.start &&
      item.end === booking.end &&
      item.rooms === booking.rooms,
  );

const refNumber = (ref: string) => Number(ref.split('-')[1]);

const nextRef = (bookings: Booking[]) =>
  `GS-${Math.max(refNumber(flagshipRef), ...bookings.map((item) => refNumber(item.ref))) + 1}`;

export async function confirmBooking(booking: Omit<Booking, 'ref'>): Promise<Booking> {
  await wait(900);
  const { bookings, extras } = getState();
  const ref = isFlagshipStay(booking) ? flagshipRef : nextRef(bookings);
  const confirmed: Booking = { ...booking, ref };
  await save({
    bookings: [confirmed, ...bookings.filter((item) => item.ref !== ref)],
    extras: extras.map((item) => (item.bookingRef ? item : { ...item, bookingRef: ref })),
  });
  return confirmed;
}

export async function cancelBooking(ref: string): Promise<void> {
  await wait(700);
  const { bookings, extras } = getState();
  await save({
    bookings: bookings.filter((item) => item.ref !== ref),
    extras: extras.filter((item) => item.bookingRef !== ref),
  });
}
