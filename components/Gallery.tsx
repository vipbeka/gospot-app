import { BlurView } from 'expo-blur';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated';

import type { Photo as PhotoSource } from '../data/types';
import { colors, cover, layout, media, motion, radius, space } from '../theme';
import { GalleryViewer } from './GalleryViewer';
import { Icon } from './Icon';
import { Photo } from './Photo';
import { Pressable } from './Pressable';
import { useScreen } from './Screen';
import { Skeleton } from './Skeleton';
import { Text } from './Text';

const BLUR = 40;

/** One wide photograph over two, scrolling at half speed behind the page that follows it. */
export function Gallery({ photos }: { photos: PhotoSource[] }) {
  const { scrollY } = useScreen();
  const isReduced = useReducedMotion();
  const [openAt, setOpenAt] = useState<number | null>(null);

  const parallax = useAnimatedStyle(() => ({
    transform: [{ translateY: isReduced ? 0 : Math.max(0, scrollY.value) * motion.parallax }],
  }));

  const tile = (index: number, style: object) => (
    <Pressable
      key={index}
      role="imagebutton"
      label={`Photo ${index + 1} of ${photos.length}`}
      hint="Opens the photo full screen"
      scale={1}
      onPress={() => setOpenAt(index)}
      style={style}
    >
      <Photo source={photos[index]} style={cover} />
    </Pressable>
  );

  return (
    <Animated.View style={[styles.gallery, parallax]}>
      {tile(0, styles.main)}
      <View style={styles.pair}>
        {tile(1, styles.side)}
        {tile(2, styles.side)}
      </View>
      <Pressable
        label={`View all ${photos.length} photos`}
        onPress={() => setOpenAt(0)}
        style={styles.pill}
      >
        <BlurView intensity={BLUR} tint="light" style={[cover, styles.blur]} />
        <View style={[cover, styles.veil]} />
        <Icon name="images-outline" label="Photos" />
        <Text variant="smStrong" tabular>
          {`View all photos · ${photos.length}`}
        </Text>
      </Pressable>
      <GalleryViewer photos={photos} openAt={openAt} onClose={() => setOpenAt(null)} />
    </Animated.View>
  );
}

export function GallerySkeleton() {
  return (
    <View style={styles.gallery}>
      <Skeleton radius={0} style={styles.main} />
      <View style={styles.pair}>
        <Skeleton width="auto" radius={0} style={styles.side} />
        <Skeleton width="auto" radius={0} style={styles.side} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  gallery: {
    marginTop: space.s8,
    marginHorizontal: layout.gutter,
    borderRadius: radius.card,
    overflow: 'hidden',
    gap: space.s4,
  },
  main: { height: media.galleryMain },
  pair: { flexDirection: 'row', gap: space.s4 },
  side: { flex: 1, height: media.gallerySide },
  pill: {
    position: 'absolute',
    end: space.s12,
    bottom: space.s12,
    minHeight: space.s40,
    paddingHorizontal: space.s16,
    borderRadius: radius.chip,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s8,
  },
  blur: { borderRadius: radius.chip, overflow: 'hidden' },
  veil: { backgroundColor: colors.veil },
});
