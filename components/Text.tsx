import {
  StyleSheet,
  Text as NativeText,
  useWindowDimensions,
  type TextProps as NativeTextProps,
} from 'react-native';

import { colors, displayCut, maxFontScale, type, type ColorName, type DisplayCut, type TypeName } from '../theme';

export type TextProps = NativeTextProps & {
  variant?: TypeName;
  cut?: DisplayCut;
  tone?: ColorName;
  align?: 'start' | 'center' | 'end';
  tabular?: boolean;
};

/** Text set larger than usual. What stands side by side then stacks. */
export const useEnlarged = () => useWindowDimensions().fontScale > 1;

/** The most lines a text takes at the usual size. Enlarged text takes as many as it needs, so nothing is lost. */
export const useLineLimit = (lines: number) => (useEnlarged() ? undefined : lines);

export function Text({
  variant = 'body',
  cut,
  tone = 'ink',
  align = 'start',
  tabular = false,
  style,
  ...rest
}: TextProps) {
  return (
    <NativeText
      maxFontSizeMultiplier={maxFontScale}
      {...rest}
      style={[
        styles.base,
        cut ? displayCut[cut] : type[variant],
        { color: colors[tone], textAlign: align },
        tabular && styles.tabular,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: { writingDirection: 'ltr' },
  tabular: { fontVariant: ['tabular-nums'] },
});
