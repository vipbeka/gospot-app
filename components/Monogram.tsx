import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { colors, mark, radius } from '../theme';
import { Text } from './Text';

type Props = { name: string; size?: keyof typeof mark.monogram };

/** The first letter of the name, or the pin of the identity while there is no name. */
export function Monogram({ name, size = 'regular' }: Props) {
  const initial = Array.from(name.trim())[0]?.toUpperCase();
  return (
    <View
      style={[styles.circle, mark.monogram[size], !initial && styles.nameless]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={initial ? `Your initial, ${initial}` : 'Account picture'}
    >
      {initial ? (
        <Text variant="h2" tone="night" align="center">
          {initial}
        </Text>
      ) : (
        <Image
          source={require('../assets/brand/gospot-symbol-dark-2000.png')}
          contentFit="contain"
          enforceEarlyResizing
          style={mark.symbol[size]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { borderRadius: radius.chip, backgroundColor: colors.yellow, alignItems: 'center', justifyContent: 'center' },
  nameless: { backgroundColor: colors.sandDeep },
});
