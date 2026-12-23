import { defaultProfile } from './account';
import type { Booking, PaymentMethod, RateId, Stay } from './types';

export const defaultStay: Stay = {
  city: 'El Gouna',
  start: '2026-12-24',
  end: '2026-12-27',
  adults: 2,
  children: 0,
  rooms: 1,
};

export const defaultRecents = ['El Gouna', 'Sharm El Sheikh'];

const guest = {
  name: defaultProfile.name,
  email: defaultProfile.email,
  phone: defaultProfile.phone,
  note: '',
};

export const flagshipRef = 'GS-48213';

export const memberBookings: Booking[] = [
  {
    ref: flagshipRef,
    propertyId: 'beit-el-bahr',
    roomId: 'deluxe',
    rateId: 'breakfast',
    nightly: 4850,
    start: '2026-12-24',
    end: '2026-12-27',
    adults: 2,
    children: 0,
    rooms: 1,
    payment: 'arrival',
    guest,
  },
  {
    ref: 'GS-41907',
    propertyId: 'qasr-el-nil',
    roomId: 'deluxe',
    rateId: 'breakfast',
    nightly: 5900,
    start: '2026-11-12',
    end: '2026-11-14',
    adults: 2,
    children: 0,
    rooms: 1,
    payment: 'arrival',
    guest,
  },
];

export const rateLabels: Record<RateId, string> = {
  breakfast: 'Breakfast included',
  roomOnly: 'Room only',
};

export const paymentMethods: { id: PaymentMethod; label: string; note?: string }[] = [
  { id: 'arrival', label: 'Pay on arrival', note: 'Nothing is charged now' },
  { id: 'transfer', label: 'Bank transfer before arrival' },
  { id: 'wallet', label: 'Mobile wallet' },
];

export const paymentLabel = (id: PaymentMethod) =>
  paymentMethods.find((method) => method.id === id)?.label ?? '';
