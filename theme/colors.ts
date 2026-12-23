/** The five colours of the GoSpot identity, the second tones of its patterns, and text shades mixed from them. */
export const colors = {
  night: '#35103F',
  nightDim: '#451A51',
  yellow: '#FFC629',
  sand: '#FFF4E6',
  sandDeep: '#FFE3BF',
  coral: '#FF6B5E',
  sea: '#1FB5A8',

  ink: '#1E0B24',
  ink2: '#5C4A63',
  ink3: '#6F5E76',
  card: '#FFFFFF',
  line: '#F3DDBE',
  /** A hairline on sandDeep, where the other one disappears. */
  lineDeep: '#EFC794',
  success: '#0B746B',
  danger: '#BF3528',
  scrim: 'rgba(30,11,36,0.5)',

  /** Text on night, and its quieter shade. */
  onNight: '#FFF4E6',
  onNight2: '#C9B3CF',
  successSoft: '#E0F4F1',
  dangerSoft: '#FFE9E5',
  sandSoft: 'rgba(255,227,191,0.4)',
  veil: 'rgba(255,255,255,0.72)',
  clear: 'transparent',
} as const;

export const gradients = {
  /** Clear, clear, at the top of the title, at the bottom of the screen. The screen places the middle two. */
  welcome: { colors: ['rgba(30,11,36,0)', 'rgba(30,11,36,0)', 'rgba(30,11,36,0.4)', 'rgba(30,11,36,0.86)'] },
  /** Eased at both ends, so no edge shows where the shade begins. */
  photoFade: {
    colors: [
      'rgba(30,11,36,0)',
      'rgba(30,11,36,0.11)',
      'rgba(30,11,36,0.33)',
      'rgba(30,11,36,0.55)',
      'rgba(30,11,36,0.66)',
    ],
    stops: [0, 0.25, 0.5, 0.75, 1],
  },
  photoText: { colors: ['rgba(30,11,36,0.66)', 'rgba(30,11,36,0.78)'], stops: [0, 1] },
  /** Lets the pattern rise out of the plain night behind the clock. */
  masthead: { colors: ['rgba(53,16,63,1)', 'rgba(53,16,63,0)'], stops: [0, 1] },
  fadeToPage: { colors: ['rgba(255,244,230,0)', 'rgba(255,244,230,1)'], stops: [0, 1] },
  shimmer: { colors: ['rgba(255,255,255,0)', 'rgba(255,255,255,0.5)', 'rgba(255,255,255,0)'], stops: [0, 0.5, 1] },
} as const;

export type ColorName = keyof typeof colors;
