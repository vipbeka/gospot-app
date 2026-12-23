import { View } from 'react-native';

import { motion } from '../theme';
import { CrossFade } from './CrossFade';
import { Text, type TextProps } from './Text';

/** Text whose old value slides up and out as the new one follows it in. */
export function RollingText({ value, ...rest }: Omit<TextProps, 'children'> & { value: string }) {
  return (
    <View accessible accessibilityLabel={value} accessibilityLiveRegion="polite">
      <CrossFade token={value} rise={motion.count.rise}>
        <Text {...rest} numberOfLines={1}>
          {value}
        </Text>
      </CrossFade>
    </View>
  );
}
