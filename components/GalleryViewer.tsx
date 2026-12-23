import { useEffect, useState } from 'react';
import { Modal, StyleSheet, useWindowDimensions, View } from 'react-native';
import {
  GestureDetector,
  GestureHandlerRootView,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
} from 'react-native-gesture-handler';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Photo as PhotoSource } from '../data/types';
import { colors, cover, layout, motion, space } from '../theme';
import { IconButton } from './IconButton';
import { PageDots } from './PageDots';
import { Pager } from './Pager';
import { Photo, photoSize } from './Photo';
import { Text } from './Text';

const MAX_ZOOM = 4;
const MIN_ZOOM = 0.8;

/** Only the photograph on screen and its two neighbours are kept in memory. */
const isNear = (page: number, index: number) => Math.abs(page - index) <= 1;

type Props = {
  photos: PhotoSource[];
  /** Photograph to open on, or null while closed. */
  openAt: number | null;
  onClose: () => void;
};

export function GalleryViewer({ photos, openAt, onClose }: Props) {
  return (
    <Modal
      visible={openAt !== null}
      transparent
      statusBarTranslucent
      animationType="none"
      supportedOrientations={['portrait']}
      onRequestClose={onClose}
    >
      {openAt === null ? null : <Viewer photos={photos} startAt={openAt} onClose={onClose} />}
    </Modal>
  );
}

function Viewer({ photos, startAt, onClose }: { photos: PhotoSource[]; startAt: number; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(startAt);
  const progress = useSharedValue(startAt);
  const isZoomed = useSharedValue(false);

  return (
    <GestureHandlerRootView style={styles.root}>
      <Animated.View
        entering={FadeIn.duration(motion.state.duration)}
        style={styles.stage}
        accessibilityViewIsModal
        onAccessibilityEscape={onClose}
      >
        <Pager
          count={photos.length}
          index={index}
          onIndexChange={setIndex}
          progress={progress}
          isLocked={isZoomed}
          style={cover}
          renderPage={(page) =>
            isNear(page, index) ? (
              <ZoomablePhoto
                source={photos[page]}
                label={`Photo ${page + 1} of ${photos.length}`}
                isCurrent={page === index}
                isZoomed={isZoomed}
              />
            ) : null
          }
        />
        <View style={[styles.head, { paddingTop: insets.top }]} pointerEvents="box-none">
          <View style={styles.side}>
            <IconButton name="close-outline" label="Close" tone="onNight" onPress={onClose} />
          </View>
          <Text variant="bodyStrong" tone="onNight" align="center" tabular style={styles.counter}>
            {`${index + 1} of ${photos.length}`}
          </Text>
          <View style={styles.side} />
        </View>
        <View style={[styles.foot, { paddingBottom: insets.bottom + space.s16 }]} pointerEvents="box-none">
          <IconButton
            name="chevron-back-outline"
            label="Previous photo"
            tone="onNight"
            isRepeatable
            isDisabled={index === 0}
            onPress={() => setIndex(index - 1)}
          />
          <PageDots count={photos.length} index={index} progress={progress} />
          <IconButton
            name="chevron-forward-outline"
            label="Next photo"
            tone="onNight"
            isRepeatable
            isDisabled={index === photos.length - 1}
            onPress={() => setIndex(index + 1)}
          />
        </View>
      </Animated.View>
    </GestureHandlerRootView>
  );
}

type ZoomProps = { source: PhotoSource; label: string; isCurrent: boolean; isZoomed: SharedValue<boolean> };

function ZoomablePhoto({ source, label, isCurrent, isZoomed }: ZoomProps) {
  const { width, height } = useWindowDimensions();
  const rest = photoSize(source, { width, height }, true);
  const zoom = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);

  useEffect(() => {
    if (isCurrent) return;
    zoom.value = 1;
    x.value = 0;
    y.value = 0;
    isZoomed.value = false;
  }, [isCurrent, isZoomed, x, y, zoom]);

  /** Moves the photograph, never pulling its edge further in than the edge of the screen. */
  const place = (toX: number, toY: number) => {
    'worklet';
    const roomX = Math.max(0, (rest.width * zoom.value - width) / 2);
    const roomY = Math.max(0, (rest.height * zoom.value - height) / 2);
    x.value = Math.min(roomX, Math.max(-roomX, toX));
    y.value = Math.min(roomY, Math.max(-roomY, toY));
  };

  const pinch = usePinchGesture({
    onActivate: () => {
      'worklet';
      isZoomed.value = true;
    },
    onUpdate: (event) => {
      'worklet';
      const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom.value * event.scaleChange));
      const change = next / zoom.value;
      const focusX = event.focalX - width / 2;
      const focusY = event.focalY - height / 2;
      zoom.value = next;
      place(focusX + (x.value - focusX) * change, focusY + (y.value - focusY) * change);
    },
    onDeactivate: () => {
      'worklet';
      if (zoom.value > 1.05) return;
      zoom.value = withSpring(1, motion.sheet);
      x.value = withSpring(0, motion.sheet);
      y.value = withSpring(0, motion.sheet);
      isZoomed.value = false;
    },
  });

  const move = usePanGesture({
    enabled: isZoomed,
    averageTouches: true,
    onUpdate: (event) => {
      'worklet';
      place(x.value + event.changeX, y.value + event.changeY);
    },
  });

  const gesture = useSimultaneousGestures(pinch, move);
  const placed = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }, { scale: zoom.value }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <View style={styles.page}>
        <Animated.View style={[cover, placed]}>
          <Photo source={source} label={label} isWhole style={cover} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  stage: { flex: 1, backgroundColor: colors.ink },
  page: { flex: 1, overflow: 'hidden' },
  head: {
    position: 'absolute',
    top: 0,
    start: 0,
    end: 0,
    paddingHorizontal: space.s8,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: layout.nav,
  },
  side: { width: space.s64 },
  counter: { flex: 1 },
  foot: {
    position: 'absolute',
    bottom: 0,
    start: 0,
    end: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.s16,
  },
});
