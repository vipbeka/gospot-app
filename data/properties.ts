import type { Amenity, City, Feature, Property } from './types';

const photo = {
  bahr: [
    require('../assets/images/property-beit-el-bahr-1.jpg'),
    require('../assets/images/property-beit-el-bahr-2.jpg'),
    require('../assets/images/property-beit-el-bahr-3.jpg'),
    require('../assets/images/property-beit-el-bahr-4.jpg'),
    require('../assets/images/property-beit-el-bahr-5.jpg'),
    require('../assets/images/property-beit-el-bahr-6.jpg'),
  ],
  nil: [
    require('../assets/images/property-qasr-el-nil-1.jpg'),
    require('../assets/images/property-qasr-el-nil-2.jpg'),
    require('../assets/images/property-qasr-el-nil-3.jpg'),
    require('../assets/images/property-qasr-el-nil-4.jpg'),
  ],
  sahar: [
    require('../assets/images/property-beit-el-sahar-1.jpg'),
    require('../assets/images/property-beit-el-sahar-2.jpg'),
    require('../assets/images/property-beit-el-sahar-3.jpg'),
  ],
  villa: [
    require('../assets/images/property-villa-nur-1.jpg'),
    require('../assets/images/property-villa-nur-2.jpg'),
    require('../assets/images/property-villa-nur-3.jpg'),
  ],
  deluxe: require('../assets/images/room-deluxe.jpg'),
  junior: require('../assets/images/room-junior.jpg'),
  lagoon: require('../assets/images/room-lagoon.jpg'),
  skyLounge: require('../assets/images/dining-sky-nile.jpg'),
  desertDinner: require('../assets/images/experience-desert.jpg'),
  reef: require('../assets/images/experience-snorkel.jpg'),
};

/** The room photographs, with the height their wide crop is centred on. */
const roomPhoto = {
  deluxe: { photo: photo.deluxe, focus: 50 },
  junior: { photo: photo.junior, focus: 62 },
  lagoon: { photo: photo.lagoon, focus: 81 },
  tent: { photo: photo.sahar[1], focus: 60 },
};

export const welcomePhotos = [
  require('../assets/images/hero-welcome-1.jpg'),
  require('../assets/images/hero-welcome-2.jpg'),
  require('../assets/images/hero-welcome-3.jpg'),
];

const amenity = {
  seaView: { icon: 'boat-outline', label: 'Sea view' },
  lakeView: { icon: 'boat-outline', label: 'Lagoon view' },
  beach: { icon: 'umbrella-outline', label: 'Private beach' },
  pool: { icon: 'water-outline', label: 'Pool' },
  infinityPool: { icon: 'water-outline', label: 'Infinity pool' },
  spa: { icon: 'flower-outline', label: 'Spa' },
  restaurants: { icon: 'restaurant-outline', label: 'On-site restaurants' },
  restaurant: { icon: 'restaurant-outline', label: 'One restaurant' },
  breakfast: { icon: 'cafe-outline', label: 'Breakfast included' },
  suites: { icon: 'bed-outline', label: 'Suites' },
  adults: { icon: 'moon-outline', label: 'Adults only' },
  betweenHills: { icon: 'triangle-outline', label: 'Between hills and sea' },
  tents: { icon: 'bonfire-outline', label: 'Luxury tents' },
  desertTrips: { icon: 'compass-outline', label: 'Desert trips' },
  reef: { icon: 'fish-outline', label: 'Coral reef' },
  family: { icon: 'people-outline', label: 'Good for families' },
  freeCancellation: { icon: 'shield-checkmark-outline', label: 'Free cancellation' },
} satisfies Record<string, Amenity>;

export const featureLabels: Record<Feature, string> = {
  privateBeach: 'Private beach',
  pool: 'Pool',
  spa: 'Spa',
  breakfast: 'Breakfast included',
  freeCancellation: 'Free cancellation',
  family: 'Good for families',
};

export const cities: City[] = [
  { name: 'Hurghada', region: 'Red Sea' },
  { name: 'El Gouna', region: 'Red Sea' },
  { name: 'Sharm El Sheikh', region: 'Red Sea' },
  { name: 'Marsa Alam', region: 'Red Sea' },
  { name: 'Cairo', region: 'Cairo and Giza' },
  { name: 'Luxor', region: 'Upper Egypt' },
  { name: 'Aswan', region: 'Upper Egypt' },
  { name: 'Alexandria', region: 'North Coast' },
  { name: 'Siwa', region: 'North Coast' },
];

export const homeCities = ['El Gouna', 'Hurghada', 'Sharm El Sheikh', 'Marsa Alam', 'Cairo', 'Luxor'];

export const regionOf = (city: string) => cities.find((item) => item.name === city)?.region;

export const properties: Property[] = [
  {
    id: 'beit-el-bahr',
    name: 'Beit El Bahr',
    city: 'El Gouna',
    area: 'Marina',
    stars: 5,
    score: 9.4,
    reviewCount: 328,
    from: 4850,
    original: 5600,
    tag: 'Most booked',
    roomsLeft: 2,
    photos: photo.bahr,
    description:
      'A low white house on the edge of the marina in El Gouna. Rooms open straight onto the water, and a short wooden walkway leads to a beach kept for guests of the house. Breakfast is served on the terrace every morning, and three restaurants are a few steps from your door.',
    highlights: ['Sea view', 'Private beach', 'Breakfast included'],
    features: ['privateBeach', 'pool', 'spa', 'breakfast', 'freeCancellation', 'family'],
    amenities: [
      amenity.seaView,
      amenity.beach,
      amenity.pool,
      amenity.spa,
      amenity.restaurants,
      amenity.breakfast,
    ],
    address: 'Marina, El Gouna, Red\u00A0Sea',
    landmark: '6-minute walk from the promenade',
    coordinates: { latitude: 27.4075, longitude: 33.6772 },
    beachMinutes: 1,
    subScores: { cleanliness: 9.5, location: 9.7, staff: 9.6, value: 8.8 },
    reviews: [
      {
        id: 'bahr-1',
        author: 'Guest from Cairo',
        date: '2026-11-28',
        score: 9.6,
        body: 'The room matches the photos. The beach is quiet early, and the staff remember you.',
      },
      {
        id: 'bahr-2',
        author: 'Guest from Alexandria',
        date: '2026-11-14',
        score: 9.4,
        body: 'Breakfast on the terrace is the best part. The marina is close, and evenings are calm.',
      },
      {
        id: 'bahr-3',
        author: 'Guest from Riyadh',
        date: '2026-10-30',
        score: 9.2,
        body: 'Check-in took minutes. The bed is comfortable and the walls are thick. We never heard the marina at night.',
      },
      {
        id: 'bahr-4',
        author: 'Family from Mansoura',
        date: '2026-10-09',
        score: 9.5,
        body: 'With three restaurants on site there is no need to go out. Book El Bahry Grill a day ahead.',
      },
      {
        id: 'bahr-5',
        author: 'Guest from Dubai',
        date: '2026-09-21',
        score: 8.8,
        body: 'The walkway to the beach is short and shaded. The pool is smaller than I expected, but always clean.',
      },
    ],
    rooms: [
      {
        id: 'deluxe',
        name: 'Deluxe room with sea view',
        shortName: 'Deluxe sea\u00A0view',
        specs: ['28 m²', 'King bed', 'Sea view', 'Balcony'],
        ...roomPhoto.deluxe,
        rates: { breakfast: 4850, roomOnly: 4300 },
      },
      {
        id: 'junior',
        name: 'Junior suite',
        shortName: 'Junior suite',
        specs: ['42 m²', 'Terrace', 'Sea view', 'Sofa'],
        ...roomPhoto.junior,
        rates: { breakfast: 6900, roomOnly: 6300 },
      },
      {
        id: 'lagoon',
        name: 'Lagoon suite',
        shortName: 'Lagoon suite',
        specs: ['56 m²', 'Private plunge pool', 'Breakfast'],
        ...roomPhoto.lagoon,
        rates: { breakfast: 9400, roomOnly: 8700 },
      },
    ],
    goodToKnow: [
      'Check-in from 15:00 · Check-out by\u00A012:00',
      'Breakfast from 07:00 to 11:00 on the terrace',
      'Hurghada Airport is a 20-minute drive away',
    ],
  },
  {
    id: 'qasr-el-nil',
    name: 'Qasr El Nil',
    city: 'El Gouna',
    area: 'Lagoons',
    stars: 5,
    score: 9.1,
    reviewCount: 214,
    from: 5900,
    original: 6700,
    tag: 'New on GoSpot',
    roomsLeft: 2,
    photos: [...photo.nil, photo.skyLounge, photo.junior],
    description:
      'A quiet palace on the lagoons of El Gouna, where every room and suite looks over the water. The pool runs to the edge of the lagoon, and the rooftop belongs to Nile Sky Lounge. It welcomes adults only, so the evenings stay calm.',
    highlights: ['Lagoon view', 'Suites', 'Infinity pool'],
    features: ['pool', 'breakfast', 'freeCancellation'],
    amenities: [
      amenity.lakeView,
      amenity.suites,
      amenity.infinityPool,
      amenity.adults,
      amenity.breakfast,
      amenity.freeCancellation,
    ],
    address: 'Lagoons, El Gouna, Red\u00A0Sea',
    landmark: '9-minute walk from downtown El Gouna',
    coordinates: { latitude: 27.3949, longitude: 33.6724 },
    beachMinutes: 14,
    subScores: { cleanliness: 9.3, location: 8.9, staff: 9.4, value: 8.8 },
    reviews: [
      {
        id: 'nil-1',
        author: 'Guest from Cairo',
        date: '2026-12-02',
        score: 9.3,
        body: 'The pool and the lagoon look like one line of water. The suite is spacious and quiet.',
      },
      {
        id: 'nil-2',
        author: 'Guest from Tanta',
        date: '2026-11-19',
        score: 8.9,
        body: 'The rooftop at sunset is worth booking. The beach is a short walk or bike ride away.',
      },
    ],
    rooms: [
      {
        id: 'deluxe',
        name: 'Deluxe room with lagoon view',
        shortName: 'Deluxe lagoon\u00A0view',
        specs: ['30 m²', 'King bed', 'Lagoon view', 'Balcony'],
        ...roomPhoto.deluxe,
        rates: { breakfast: 5900, roomOnly: 5300 },
      },
      {
        id: 'junior',
        name: 'Junior suite',
        shortName: 'Junior suite',
        specs: ['44 m²', 'Terrace', 'Lagoon view', 'Sofa'],
        ...roomPhoto.junior,
        rates: { breakfast: 8200, roomOnly: 7500 },
      },
      {
        id: 'lagoon',
        name: 'Lagoon suite',
        shortName: 'Lagoon suite',
        specs: ['58 m²', 'Private plunge pool', 'Living room'],
        ...roomPhoto.lagoon,
        rates: { breakfast: 11200, roomOnly: 10400 },
      },
    ],
    goodToKnow: [
      'Check-in from 15:00 · Check-out by\u00A012:00',
      'Breakfast from 07:30 to 11:00 by the lagoon',
      'Hurghada Airport is a 25-minute drive away',
    ],
  },
  {
    id: 'beit-el-sahar',
    name: 'Beit El Sahara',
    city: 'Marsa Alam',
    area: 'Coast road',
    stars: 4,
    score: 8.9,
    reviewCount: 176,
    from: 3750,
    original: 4300,
    tag: 'New on GoSpot',
    roomsLeft: 2,
    photos: [...photo.sahar, photo.desertDinner, photo.lagoon, photo.junior],
    description:
      'Luxury tents between the hills and the sea, on a quiet road south of Marsa Alam. Desert trips start at the door, and everyone is back before dinner. At night the only light comes from the stars and the fire.',
    highlights: ['Between hills and sea', 'Luxury tents', 'Desert trips'],
    features: ['breakfast', 'freeCancellation', 'family'],
    amenities: [
      amenity.betweenHills,
      amenity.tents,
      amenity.desertTrips,
      amenity.breakfast,
      amenity.family,
      amenity.freeCancellation,
    ],
    address: 'Coast road, Marsa Alam, Red\u00A0Sea',
    landmark: '4-minute walk from the beach',
    coordinates: { latitude: 25.0676, longitude: 34.879 },
    beachMinutes: 4,
    subScores: { cleanliness: 8.8, location: 9.2, staff: 9.3, value: 8.3 },
    reviews: [
      {
        id: 'sahar-1',
        author: 'Guest from Assiut',
        date: '2026-11-22',
        score: 9.1,
        body: 'The tent is warm at night and the sky is full of stars. We loved dinner by the fire.',
      },
      {
        id: 'sahar-2',
        author: 'Guest from Giza',
        date: '2026-10-17',
        score: 8.7,
        body: 'It is far from everything, so it is very quiet. Bring a jacket: evenings cool down fast.',
      },
    ],
    rooms: [
      {
        id: 'deluxe',
        name: 'Deluxe room with sea view',
        shortName: 'Deluxe sea\u00A0view',
        specs: ['32 m²', 'King bed', 'Sea view', 'Balcony'],
        ...roomPhoto.deluxe,
        rates: { breakfast: 3750, roomOnly: 3300 },
      },
      {
        id: 'junior',
        name: 'Junior suite',
        shortName: 'Junior suite',
        specs: ['45 m²', 'Terrace', 'Sea view', 'Sofa'],
        ...roomPhoto.tent,
        rates: { breakfast: 5200, roomOnly: 4700 },
      },
      {
        id: 'lagoon',
        name: 'Lagoon suite',
        shortName: 'Lagoon suite',
        specs: ['60 m²', 'Private plunge pool', 'Living room'],
        ...roomPhoto.lagoon,
        rates: { breakfast: 7300, roomOnly: 6700 },
      },
    ],
    goodToKnow: [
      'Check-in from 15:00 · Check-out by\u00A012:00',
      'Breakfast from 06:30 to 10:30 in the courtyard',
      'Marsa Alam Airport is a 45-minute drive away',
    ],
  },
  {
    id: 'villa-nur',
    name: 'Villa Nour',
    city: 'Sharm El Sheikh',
    area: 'Nabq',
    stars: 5,
    score: 9.6,
    reviewCount: 402,
    from: 7200,
    original: 8100,
    tag: 'Most booked',
    roomsLeft: 2,
    photos: [...photo.villa, photo.reef, photo.lagoon, photo.junior],
    description:
      'A white villa among the palms of Nabq beach, facing a reef you can swim to from the sand. It has a spa and one restaurant that cooks what came in from the sea that morning. A place for slow days and few guests.',
    highlights: ['Private beach', 'Coral reef', 'Spa'],
    features: ['privateBeach', 'spa', 'freeCancellation', 'family'],
    amenities: [
      amenity.beach,
      amenity.reef,
      amenity.spa,
      amenity.restaurant,
      amenity.family,
      amenity.freeCancellation,
    ],
    address: 'Nabq, Sharm El Sheikh, Red\u00A0Sea',
    landmark: '5-minute walk from the Nabq promenade',
    coordinates: { latitude: 28.0316, longitude: 34.4313 },
    beachMinutes: 2,
    subScores: { cleanliness: 9.7, location: 9.8, staff: 9.7, value: 9.2 },
    reviews: [
      {
        id: 'villa-1',
        author: 'Guest from Port Said',
        date: '2026-12-06',
        score: 9.8,
        body: 'You walk from the villa to the reef. The gear is ready, and the instructor is patient.',
      },
      {
        id: 'villa-2',
        author: 'Guest from Amman',
        date: '2026-11-11',
        score: 9.5,
        body: 'There are few guests, so you never wait. The spa is well run, and dinner is always fresh.',
      },
    ],
    rooms: [
      {
        id: 'deluxe',
        name: 'Deluxe room with sea view',
        shortName: 'Deluxe sea\u00A0view',
        specs: ['34 m²', 'King bed', 'Sea view', 'Balcony'],
        ...roomPhoto.deluxe,
        rates: { breakfast: 7200, roomOnly: 6500 },
      },
      {
        id: 'junior',
        name: 'Junior suite',
        shortName: 'Junior suite',
        specs: ['48 m²', 'Terrace', 'Sea view', 'Sofa'],
        ...roomPhoto.junior,
        rates: { breakfast: 9900, roomOnly: 9100 },
      },
      {
        id: 'lagoon',
        name: 'Lagoon suite',
        shortName: 'Lagoon suite',
        specs: ['64 m²', 'Private plunge pool', 'Living room'],
        ...roomPhoto.lagoon,
        rates: { breakfast: 13400, roomOnly: 12500 },
      },
    ],
    goodToKnow: [
      'Check-in from 15:00 · Check-out by\u00A012:00',
      'Breakfast from 07:00 to 11:00 on the beach',
      'Sharm El Sheikh Airport is a 10-minute drive away',
    ],
  },
];

export const propertyById = (id: string) => properties.find((item) => item.id === id);

export const lowestRate = Math.min(...properties.map((item) => item.from));

export const ratingWord = (score: number) => {
  if (score >= 9) return 'Exceptional';
  if (score >= 8.5) return 'Excellent';
  if (score >= 8) return 'Very good';
  return 'Good';
};
