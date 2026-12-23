import { useEffect } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { colors, layout, motion, radius, space } from '../theme';
import { Icon } from './Icon';
import { Text } from './Text';
import { TextButton } from './TextButton';

type Props = { text: string; action?: { label: string; onPress: () => void } };

/** Something went wrong with what the person just did, and what to do about it. */
export function Banner({ text, action }: Props) {
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(text);
  }, [text]);

  return (
    <Animated.View entering={FadeIn.duration(motion.state.duration)} style={styles.banner}>
      <Icon name="alert-circle-outline" label="Problem" tone="danger" />
      <View style={styles.text}>
        <Text variant="sm" tone="danger">
          {text}
        </Text>
      </View>
      {action ? <TextButton label={action.label} tone="danger" onPress={action.onPress} /> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    minHeight: layout.buttonSm,
    paddingHorizontal: space.s16,
    borderRadius: radius.field,
    backgroundColor: colors.dangerSoft,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s8,
  },
  text: { flex: 1, paddingVertical: space.s12 },
});
