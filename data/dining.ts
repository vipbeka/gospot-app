import type { Restaurant } from './types';

export const tableSlots = ['19:00', '19:30', '20:00', '20:30', '21:00'];

export const restaurants: Restaurant[] = [
  {
    id: 'zaytoun',
    name: 'El Zaytoun',
    propertyId: 'beit-el-bahr',
    cuisine: 'Seafood',
    opens: '07:00',
    closes: '23:00',
    band: [250, 450],
    score: 8.9,
    photo: require('../assets/images/dining-zaytoun.jpg'),
    description: 'The day’s catch from Red Sea boats, grilled or as sayadeya. The terrace looks over the marina.',
    menu: [
      { name: 'Grilled sea bass, lemon, cumin', price: 390 },
      { name: 'Sayadeya with brown rice', price: 320 },
      { name: 'Tahini salad and fresh bread', price: 90 },
    ],
    walkMinutes: 5,
  },
  {
    id: 'bahri',
    name: 'El Bahry Grill',
    propertyId: 'beit-el-bahr',
    cuisine: 'Charcoal grill',
    opens: '13:00',
    closes: '00:00',
    band: [300, 600],
    score: 9.2,
    photo: require('../assets/images/dining-bahri.jpg'),
    description: 'Natural charcoal and an open fire, from kofta to lamb chops. The courtyard is open to the sea.',
    menu: [
      { name: 'Charcoal lamb chops', price: 560 },
      { name: 'Baladi kofta', price: 340 },
      { name: 'Grilled vegetables with za’atar', price: 160 },
    ],
    walkMinutes: 4,
  },
  {
    id: 'nakheel',
    name: 'El Nakheel Café',
    propertyId: 'beit-el-bahr',
    cuisine: 'Coffee, oriental sweets',
    opens: '08:00',
    closes: '22:00',
    band: [80, 180],
    score: 8.7,
    photo: require('../assets/images/dining-nakheel.jpg'),
    description: 'Coffee roasted weekly, and oriental sweets baked twice a day. A quiet place to read.',
    menu: [
      { name: 'Turkish coffee with cardamom', price: 80 },
      { name: 'Basbousa with cream', price: 110 },
      { name: 'Kunafa with nuts', price: 150 },
    ],
    walkMinutes: 3,
  },
  {
    id: 'sky-nile',
    name: 'Nile Sky Lounge',
    propertyId: 'qasr-el-nil',
    cuisine: 'Small plates and drinks',
    opens: '17:00',
    closes: '01:00',
    band: [200, 500],
    score: 9.0,
    photo: require('../assets/images/dining-sky-nile.jpg'),
    description: 'Small plates and cold drinks on the hotel rooftop. The best time is half an hour before sunset.',
    menu: [
      { name: 'Mixed small plates for two', price: 380 },
      { name: 'Prawns with garlic and lemon', price: 450 },
      { name: 'Pomegranate juice with mint', price: 120 },
    ],
    walkMinutes: 12,
  },
];

export const restaurantById = (id: string) => restaurants.find((item) => item.id === id);
