import type { Day } from '../data/types';
import { daysFromToday, toDate } from './mock-api';

export const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function money(amount: number, withUnit = true): string {
  const digits = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return withUnit ? `EGP\u00A0${digits}` : digits;
}

/** The space does not break, so a line never ends between a day and its month. */
const dayMonth = (date: Date) => `${date.getDate()}\u00A0${monthNames[date.getMonth()]}`;

export function dateRange(from: Day, to: Day): string {
  const a = toDate(from);
  const b = toDate(to);
  if (from === to) return dayMonth(b);
  return a.getMonth() === b.getMonth()
    ? `${a.getDate()}\u00A0–\u2060\u00A0${dayMonth(b)}`
    : `${dayMonth(a)}\u00A0– ${dayMonth(b)}`;
}

export function dateLong(day: Day): string {
  const date = toDate(day);
  const distance = daysFromToday(day);
  return distance >= 0 && distance <= 7
    ? `${weekdays[date.getDay()]} ${dayMonth(date)}`
    : `${dayMonth(date)} ${date.getFullYear()}`;
}
