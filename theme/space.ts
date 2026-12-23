import type { ViewStyle } from 'react-native';

export const space = {
  s4: 4,
  s8: 8,
  s12: 12,
  s16: 16,
  s20: 20,
  s24: 24,
  s32: 32,
  s40: 40,
  s48: 48,
  s64: 64,
} as const;

export const layout = {
  gutter: 20,
  section: 28,
  cardPadding: 16,
  listGap: 12,
  barGap: 16,
  nav: 52,
  tabBar: 56,
  stickyBar: 72,
  resultsBar: 64,
  hit: 44,
  button: 56,
  buttonInBar: 52,
  buttonSm: 48,
  searchField: 52,
  filterRow: 52,
  listRow: 48,
  chip: 36,
  dot: 6,
  dotActive: 24,
  thumb: 88,
  wideCard: 236,
  narrowCard: 200,
} as const;

/** Heights of photographs and of the blocks that stand in for them. */
export const media = {
  hero: 200,
  stay: 160,
  stayFull: 196,
  dining: 132,
  restaurant: 140,
  restaurantDetail: 200,
  experience: 120,
  experienceFull: 160,
  room: 92,
  booking: 120,
  galleryMain: 280,
  gallerySide: 136,
  row: 88,
  mini: 56,
  place: 96,
  upsell: 120,
  banner: 72,
} as const;

/** Fixed marks drawn with views. */
export const mark = {
  badge: { width: 36, height: 28 },
  radio: 22,
  checkbox: 24,
  radioDot: 10,
  monogram: { regular: { width: 72, height: 72 }, small: { width: 56, height: 56 } },
  symbol: { regular: { width: 36, height: 42 }, small: { width: 28, height: 32 } },
  success: 64,
  check: {
    box: { width: 32, height: 26 },
    stroke: 4,
    short: { length: 14, start: 0, top: 15, turn: '45deg' },
    long: { length: 28, start: 6, top: 10, turn: '-48deg' },
  },
  heroArrow: 32,
  bar: 4,
  otp: { width: 48, height: 56 },
  caret: { width: 1, height: 24 },
  swatch: { width: 36, height: 4 },
  /** The logo files are 2000 by 565. */
  logo: { small: { width: 99, height: 28 }, regular: { width: 127, height: 36 } },
} as const;

export const radius = {
  card: 18,
  image: 14,
  field: 14,
  button: 14,
  sheet: 28,
  chip: 999,
  badge: 10,
  thumb: 12,
} as const;

/** Covers the parent edge to edge. */
export const cover = { position: 'absolute', top: 0, bottom: 0, start: 0, end: 0 } as const satisfies ViewStyle;

export const border = { line: 1, focus: 1.5 } as const;

export const icon = { regular: 22, state: 40 } as const;

export const shadow = {
  card: { boxShadow: '0px 6px 18px rgba(30,11,36,0.06)' },
  sticky: { boxShadow: '0px -6px 20px rgba(30,11,36,0.07)' },
} as const satisfies Record<string, ViewStyle>;
