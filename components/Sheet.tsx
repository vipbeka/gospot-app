import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Pressable as NativePressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  GestureDetector,
  GestureHandlerRootView,
  useNativeGesture,
  usePanGesture,
} from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { border, colors, cover, layout, mark, motion, radius, space } from '../theme';
import { IconButton } from './IconButton';
import { KeyboardScope, useKeyboardOpen, useKeyboardReveal } from './KeyboardScope';
import { Text, useLineLimit } from './Text';

const detents = { medium: 0.5, large: 0.92 } as const;

const RESISTANCE = 0.18;
const DISMISS_AT = 0.33;

/** Keeps the last item on screen while its sheet slides away, then lets go of it. */
export function useRetained<T>(value: T | null) {
  const [kept, setKept] = useState(value);
  if (value !== null && value !== kept) setKept(value);
  const release = useCallback(() => setKept(null), []);
  return { item: value ?? kept, release };
}

type Props = {
  isOpen: boolean;
  onClose: () => void;
  /** Runs once the sheet has left the screen. */
  onClosed?: () => void;
  /** While something is being saved the sheet stays put. */
  isLocked?: boolean;
  title: string;
  detent?: keyof typeof detents;
  end?: ReactNode;
  footer?: ReactNode;
  scrollRef?: (scroll: Animated.ScrollView | null) => void;
  children: ReactNode;
};

export function Sheet({
  isOpen,
  onClose,
  onClosed,
  isLocked = false,
  title,
  detent = 'large',
  end,
  footer,
  scrollRef,
  children,
}: Props) {
  const window = useWindowDimensions();
  const titleLines = useLineLimit(1);
  const insets = useSafeAreaInsets();
  const isReduced = useReducedMotion();
  const isKeyboardOpen = useKeyboardOpen();
  const [isMounted, setMounted] = useState(isOpen);
  const [footerHeight, setFooterHeight] = useState(0);
  const height = Math.round(window.height * detents[detent]);

  const offset = useSharedValue(height);
  const visibility = useSharedValue(0);
  const scrollY = useSharedValue(0);
  const grabbedAt = useSharedValue(0);
  const scroll = useAnimatedRef<Animated.ScrollView>();
  const reveal = useKeyboardReveal(scroll, scrollY, footer ? footerHeight : 0);

  const afterClose = useRef(onClosed);
  afterClose.current = onClosed;

  const finish = useCallback(() => {
    setMounted(false);
    afterClose.current?.();
  }, []);

  if (isOpen && !isMounted) setMounted(true);

  useEffect(() => {
    if (!isMounted) return;
    if (isOpen) {
      scrollY.value = 0;
      offset.value = isReduced ? 0 : height;
      visibility.value = withTiming(1, isReduced ? motion.reduced : motion.scrim);
      if (!isReduced) offset.value = withSpring(0, motion.sheet);
      return;
    }
    visibility.value = withTiming(0, isReduced ? motion.reduced : motion.sheetOut, (isDone) => {
      if (isDone) runOnJS(finish)();
    });
    if (!isReduced) offset.value = withTiming(height, motion.sheetOut);
  }, [finish, height, isMounted, isOpen, isReduced, offset, scrollY, visibility]);

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const scrolling = useNativeGesture({});
  const dragging = usePanGesture({
    enabled: !isLocked,
    activeOffsetY: [-10, 10],
    failOffsetX: [-16, 16],
    simultaneousWith: scrolling,
    onActivate: () => {
      'worklet';
      grabbedAt.value = 0;
    },
    onUpdate: (event) => {
      'worklet';
      if (scrollY.value > 0) {
        grabbedAt.value = event.translationY;
        return;
      }
      const travel = event.translationY - grabbedAt.value;
      offset.value = travel > 0 ? travel : travel * RESISTANCE;
    },
    onDeactivate: (event) => {
      'worklet';
      const isFlung = event.velocityY > motion.dismissVelocity && scrollY.value <= 0;
      if (offset.value > height * DISMISS_AT || (isFlung && offset.value > 0)) {
        runOnJS(onClose)();
      } else {
        offset.value = withSpring(0, motion.sheet);
      }
    },
  });

  const scrimStyle = useAnimatedStyle(() => ({ opacity: visibility.value }));
  const sheetStyle = useAnimatedStyle(() => ({
    opacity: isReduced ? visibility.value : 1,
    transform: [{ translateY: Math.max(offset.value, -space.s24) }],
  }));

  if (!isMounted) return null;

  const dismiss = isLocked ? undefined : onClose;

  return (
    <Modal
      visible
      transparent
      statusBarTranslucent
      animationType="none"
      supportedOrientations={['portrait']}
      onRequestClose={dismiss}
    >
      <GestureHandlerRootView style={styles.root}>
        <Animated.View style={[cover, styles.scrim, scrimStyle]} />
        <NativePressable style={styles.dismiss} onPress={dismiss} accessible={false} />
        <GestureDetector gesture={dragging}>
          <Animated.View style={[styles.sheet, { height: height + space.s24 }, sheetStyle]} accessibilityViewIsModal>
            <View style={styles.handle} />
            <View style={styles.header}>
              <View style={styles.side}>
                <IconButton name="close-outline" label="Close" onPress={onClose} isDisabled={isLocked} />
              </View>
              <Text variant="h2" align="center" numberOfLines={titleLines} style={styles.title} accessibilityRole="header">
                {title}
              </Text>
              <View style={[styles.side, styles.sideEnd]}>{end}</View>
            </View>

            <KeyboardAvoidingView
              behavior="padding"
              keyboardVerticalOffset={window.height - height}
              style={styles.body}
            >
              <KeyboardScope value={reveal}>
                <GestureDetector gesture={scrolling}>
                  <Animated.ScrollView
                    ref={(node: Animated.ScrollView | null) => {
                      scroll(node);
                      scrollRef?.(node);
                    }}
                    onScroll={onScroll}
                    scrollEventThrottle={16}
                    bounces={false}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="interactive"
                    contentContainerStyle={{
                      paddingBottom: footer ? space.s24 : insets.bottom + space.s24,
                    }}
                  >
                    {children}
                  </Animated.ScrollView>
                </GestureDetector>
              </KeyboardScope>
              {footer ? (
                <View
                  style={[styles.footer, { paddingBottom: isKeyboardOpen ? space.s16 : insets.bottom + space.s8 }]}
                  onLayout={({ nativeEvent }) => setFooterHeight(nativeEvent.layout.height)}
                >
                  {footer}
                </View>
              ) : null}
            </KeyboardAvoidingView>
            <View style={styles.underlap} />
          </Animated.View>
        </GestureDetector>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  scrim: { backgroundColor: colors.scrim },
  dismiss: { flex: 1 },
  sheet: {
    marginBottom: -space.s24,
    backgroundColor: colors.sand,
    borderTopStartRadius: radius.sheet,
    borderTopEndRadius: radius.sheet,
    overflow: 'hidden',
  },
  handle: {
    ...mark.swatch,
    marginTop: space.s8,
    borderRadius: radius.chip,
    backgroundColor: colors.line,
    alignSelf: 'center',
  },
  header: {
    minHeight: layout.nav,
    paddingHorizontal: space.s8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  side: { minWidth: space.s64, alignItems: 'flex-start' },
  sideEnd: { alignItems: 'flex-end', paddingEnd: space.s12 },
  title: { flex: 1 },
  body: { flex: 1 },
  footer: {
    paddingTop: space.s12,
    paddingHorizontal: layout.gutter,
    backgroundColor: colors.card,
    borderTopWidth: border.line,
    borderTopColor: colors.line,
  },
  underlap: { height: space.s24, backgroundColor: colors.sand },
});
