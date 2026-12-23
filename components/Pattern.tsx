import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { cover, motion } from '../theme';
import { photoSize } from './Photo';

const files = {
  night: require('../assets/brand/pattern-night-3200.png'),
  sand: require('../assets/brand/pattern-sand-3200.png'),
  full: require('../assets/brand/pattern-full-3200.png'),
};

type Props = { name: keyof typeof files; style?: StyleProp<ViewStyle> };

/** The pattern of the identity, eight tiles across. It is decoration, so it is silent, and leaves the plain colour if it cannot be drawn. */
export function Pattern({ name, style }: Props) {
  const [block, setBlock] = useState<{ width: number; height: number } | null>(null);

  return (
    <View
      style={[cover, styles.window, style]}
      onLayout={({ nativeEvent: { layout } }) => setBlock({ width: layout.width, height: layout.height })}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {block ? (
        <Image
          source={files[name]}
          contentFit="cover"
          enforceEarlyResizing
          cachePolicy="memory-disk"
          transition={motion.image}
          style={photoSize(files[name], block)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  window: { overflow: 'hidden', pointerEvents: 'none' },
});
