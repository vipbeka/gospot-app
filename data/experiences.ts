import type { Experience, ExperienceCategory } from './types';

export const experienceCategories: ExperienceCategory[] = ['Sea', 'Desert', 'Culture', 'Family'];

export const experiences: Experience[] = [
  {
    id: 'felucca',
    name: 'Sunset felucca',
    city: 'El Gouna',
    propertyId: 'beit-el-bahr',
    duration: '90 minutes',
    price: 1450,
    includes: ['Guide', 'Drinks'],
    categories: ['Sea', 'Family'],
    startsAt: '16:00',
    photo: require('../assets/images/experience-felucca.jpg'),
    focus: 60,
  },
  {
    id: 'desert',
    name: 'Desert dinner',
    city: 'Marsa Alam',
    propertyId: 'beit-el-sahar',
    duration: '3 hours',
    price: 2100,
    includes: ['Transfer', 'Dinner', 'Stargazing'],
    categories: ['Desert'],
    startsAt: '17:30',
    photo: require('../assets/images/experience-desert.jpg'),
  },
  {
    id: 'snorkel',
    name: 'Reef snorkelling',
    city: 'Sharm El Sheikh',
    propertyId: 'villa-nur',
    duration: '4 hours',
    price: 1800,
    includes: ['Gear', 'Instructor', 'Lunch'],
    categories: ['Sea', 'Family'],
    startsAt: '09:00',
    photo: require('../assets/images/experience-snorkel.jpg'),
  },
  {
    id: 'balloon',
    name: 'Balloon over Luxor',
    city: 'Luxor',
    propertyId: null,
    duration: '5 hours',
    price: 4300,
    includes: ['Transfer', 'Breakfast', 'Photos'],
    categories: ['Culture'],
    startsAt: '04:30',
    photo: require('../assets/images/experience-balloon.jpg'),
    focus: 72,
  },
];

export const experienceById = (id: string) => experiences.find((item) => item.id === id);
