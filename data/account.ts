import type { Country, LegalDocument, Preferences, Profile, Question } from './types';

export const defaultProfile: Profile = {
  name: 'Mohamed Ahmed',
  phone: '+20 101 805 6954',
  email: 'mohamed@example.com',
  city: 'Cairo',
  interests: ['Beach', 'Seafood', 'Desert trips'],
};

export const defaultFavourites = ['beit-el-bahr', 'villa-nur'];

export const defaultPreferences: Preferences = { bookingUpdates: true, offers: false };

export const profileCities = ['Cairo', 'El Gouna', 'Alexandria', 'Riyadh'];

export const interestOptions = ['Beach', 'Seafood', 'Water sports', 'Desert trips', 'Spa', 'Family'];

export const countries: Country[] = [
  {
    id: 'eg',
    name: 'Egypt',
    flag: '🇪🇬',
    dial: '+20',
    sample: '101 805 6954',
    hint: 'An Egyptian mobile number: 10 digits, without the first zero.',
  },
  {
    id: 'sa',
    name: 'Saudi Arabia',
    flag: '🇸🇦',
    dial: '+966',
    sample: '050 000 0000',
    hint: 'A Saudi mobile number: 10 digits, starting with zero.',
  },
  {
    id: 'ae',
    name: 'United Arab Emirates',
    flag: '🇦🇪',
    dial: '+971',
    sample: '050 000 0000',
    hint: 'An Emirati mobile number: 10 digits, starting with zero.',
  },
];

export const support = { phone: '+20 101 805 6954', dial: '+201018056954', whatsapp: '201018056954' };

export const appVersion = '1.0.0';

export const aboutText =
  'A small collection of chosen houses on the Red Sea and the Nile, with their restaurants and trips.';

export const questions: Question[] = [
  {
    id: 'dates',
    question: 'How do I change my dates?',
    answer:
      'Open Trips, then the booking. Cancel it while cancellation is still free, then book again with the new dates.',
  },
  {
    id: 'payment',
    question: 'When do I pay?',
    answer: 'With pay on arrival, nothing is charged now. You pay at reception when you check in.',
  },
  {
    id: 'tables',
    question: 'Do I need to book restaurants in advance?',
    answer: 'Book at least a day ahead, especially for 20:00 and 20:30.',
  },
];

export const legal = {
  terms: {
    title: 'Terms',
    paragraphs: [
      'GoSpot offers stays, restaurants and trips picked by its team, and confirms the booking in your name with the hotel you choose.',
      'Prices are in Egyptian pounds. Taxes and service appear in the price summary before you confirm.',
      'You can review or cancel a booking from Trips, under the cancellation policy shown with its rate.',
    ],
  },
  privacy: {
    title: 'Privacy policy',
    paragraphs: [
      'We keep your name, phone number and email on this device to fill in your bookings.',
      'The hotel receives only what it needs to welcome you: name, phone number and arrival date.',
      'To delete your data from the device, sign out in Account.',
    ],
  },
  bookingTerms: {
    title: 'Booking terms',
    paragraphs: [
      'A booking is confirmed as soon as you complete it. Its number appears on the same screen and in Trips.',
      'Check-in is from 15:00 and check-out is by 12:00. Every guest needs a valid ID.',
      'The total includes 12% taxes and service, and is paid with the method you chose.',
    ],
  },
  cancellation: {
    title: 'Cancellation policy',
    paragraphs: [
      'Rates with breakfast can be cancelled free of charge until 18:00, two days before arrival.',
      'After that time, the first night is charged.',
      'Room-only rates are not refundable if you cancel or do not arrive.',
    ],
  },
} satisfies Record<string, LegalDocument>;

export type LegalId = keyof typeof legal;
