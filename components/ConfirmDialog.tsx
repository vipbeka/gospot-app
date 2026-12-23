import { Modal, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';

import { border, colors, cover, motion, radius, space } from '../theme';
import { SecondaryButton } from './SecondaryButton';
import { Text } from './Text';

type Props = {
  isOpen: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  dismissLabel: string;
  isBusy?: boolean;
  onConfirm: () => void;
  onDismiss: () => void;
};

export function ConfirmDialog({
  isOpen,
  title,
  body,
  confirmLabel,
  dismissLabel,
  isBusy = false,
  onConfirm,
  onDismiss,
}: Props) {
  const isReduced = useReducedMotion();
  const duration = isReduced ? motion.reduced.duration : motion.state.duration;

  return (
    <Modal visible={isOpen} transparent statusBarTranslucent animationType="none" onRequestClose={isBusy ? undefined : onDismiss}>
      <View style={styles.root} accessibilityViewIsModal>
        <Animated.View entering={FadeIn.duration(duration)} style={[cover, styles.scrim]} />
        <Animated.View entering={FadeIn.duration(duration)} style={styles.dialog}>
          <Text variant="h3" align="center" accessibilityRole="header">
            {title}
          </Text>
          <Text variant="sm" tone="ink2" align="center" style={styles.body}>
            {body}
          </Text>
          <View style={styles.actions}>
            <SecondaryButton label={confirmLabel} tone="danger" onPress={onConfirm} isBusy={isBusy} />
            <SecondaryButton label={dismissLabel} onPress={onDismiss} isDisabled={isBusy} />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', padding: space.s32 },
  scrim: { backgroundColor: colors.scrim },
  dialog: {
    padding: space.s24,
    borderRadius: radius.card,
    borderWidth: border.line,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  body: { marginTop: space.s8 },
  actions: { marginTop: space.s24, gap: space.s8 },
});
