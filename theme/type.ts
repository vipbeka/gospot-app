import type { TextStyle } from 'react-native';

export const fonts = {
  regular: 'Rubik_400Regular',
  medium: 'Rubik_500Medium',
  bold: 'Rubik_700Bold',
  extraBold: 'Rubik_800ExtraBold',
} as const;

export const fontFiles = {
  [fonts.regular]: require('../assets/fonts/Rubik_400Regular.ttf'),
  [fonts.medium]: require('../assets/fonts/Rubik_500Medium.ttf'),
  [fonts.bold]: require('../assets/fonts/Rubik_700Bold.ttf'),
  [fonts.extraBold]: require('../assets/fonts/Rubik_800ExtraBold.ttf'),
};

const style = (fontSize: number, lineHeight: number, fontFamily: string) =>
  ({ fontSize, lineHeight, fontFamily }) satisfies TextStyle;

export const type = {
  display: style(34, 46, fonts.extraBold),
  h1: style(28, 40, fonts.bold),
  h2: style(22, 34, fonts.bold),
  h3: style(18, 28, fonts.bold),
  body: style(16, 26, fonts.regular),
  bodyStrong: style(16, 26, fonts.medium),
  sm: style(14, 23, fonts.regular),
  smStrong: style(14, 23, fonts.medium),
  caption: style(12, 20, fonts.regular),
  overline: style(11, 18, fonts.medium),
} as const;

export type TypeName = keyof typeof type;

/** The heaviest weight at the two sizes used outside the welcome titles. */
export const displayCut = {
  hero: style(24, 32, fonts.extraBold),
  title: style(28, 40, fonts.extraBold),
} as const;

export type DisplayCut = keyof typeof displayCut;

/** Dynamic Type ceiling. */
export const maxFontScale = 1.4;
