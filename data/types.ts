import type Ionicons from '@expo/vector-icons/Ionicons';

export type IconName = keyof typeof Ionicons.glyphMap;

/** Calendar day as YYYY-MM-DD, so a stay never shifts with the device time zone. */
export type Day = string;

export type Photo = number;

export type Region = 'Red Sea' | 'Cairo and Giza' | 'Upper Egypt' | 'North Coast';

export type City = { name: string; region: Region };

export type Feature = 'privateBeach' | 'pool' | 'spa' | 'breakfast' | 'freeCancellation' | 'family';

export type Amenity = { icon: IconName; label: string };

export type SubScores = { cleanliness: number; location: number; staff: number; value: number };

export type Review = { id: string; author: string; date: Day; score: number; body: string };

export type RateId = 'breakfast' | 'roomOnly';

export type RoomType = {
  id: string;
  name: string;
  shortName: string;
  specs: string[];
  photo: Photo;
  /** Where the subject of the photograph sits, in percent from the top. */
  focus?: number;
  rates: Record<RateId, number>;
};

export type Property = {
  id: string;
  name: string;
  city: string;
  area: string;
  stars: 3 | 4 | 5;
  score: number;
  reviewCount: number;
  from: number;
  original: number;
  tag: 'Most booked' | 'New on GoSpot';
  roomsLeft: number;
  photos: Photo[];
  description: string;
  highlights: string[];
  features: Feature[];
  amenities: Amenity[];
  address: string;
  landmark: string;
  coordinates: { latitude: number; longitude: number };
  beachMinutes: number;
  subScores: SubScores;
  reviews: Review[];
  rooms: RoomType[];
  goodToKnow: string[];
};

export type MenuItem = { name: string; price: number };

export type Restaurant = {
  id: string;
  name: string;
  propertyId: string;
  cuisine: string;
  opens: string;
  closes: string;
  band: [number, number];
  score: number;
  photo: Photo;
  description: string;
  menu: MenuItem[];
  walkMinutes: number;
};

export type ExperienceCategory = 'Sea' | 'Desert' | 'Culture' | 'Family';

export type Experience = {
  id: string;
  name: string;
  city: string;
  propertyId: string | null;
  duration: string;
  price: number;
  includes: string[];
  categories: ExperienceCategory[];
  startsAt: string;
  photo: Photo;
  /** Where the subject of the photograph sits, in percent from the top. */
  focus?: number;
};

export type PaymentMethod = 'arrival' | 'transfer' | 'wallet';

export type Guest = { name: string; email: string; phone: string; note: string };

export type Booking = {
  ref: string;
  propertyId: string;
  roomId: string;
  rateId: RateId;
  nightly: number;
  start: Day;
  end: Day;
  adults: number;
  children: number;
  rooms: number;
  payment: PaymentMethod;
  guest: Guest;
};

export type TripExtra = {
  id: string;
  kind: 'table' | 'experience';
  itemId: string;
  bookingRef: string | null;
  date: Day;
  time: string;
  party: number;
  note: string;
};

export type Stay = {
  city: string | null;
  start: Day | null;
  end: Day | null;
  adults: number;
  children: number;
  rooms: number;
};

export type SortKey = 'recommended' | 'price' | 'rating' | 'beach';

export type Filters = { price: [number, number]; stars: number[]; features: Feature[] };

export type Profile = {
  name: string;
  phone: string;
  email: string;
  city: string;
  interests: string[];
};

export type Session = { kind: 'guest' | 'member'; profileComplete: boolean };

export type Preferences = { bookingUpdates: boolean; offers: boolean };

export type Country = { id: string; name: string; flag: string; dial: string; sample: string; hint: string };

export type LegalDocument = { title: string; paragraphs: string[] };

export type Question = { id: string; question: string; answer: string };
