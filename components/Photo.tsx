import { Image } from 'expo-image';
import { useState, type ReactNode } from 'react';
import { Image as Asset, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { Photo as PhotoSource } from '../data/types';
import { usePhotosFail } from '../lib/mock-api';
import { border, colors, cover, icon, motion } from '../theme';
import { Icon } from './Icon';

/** A whole photograph is decoded at twice the size of the screen, so that it stays sharp when enlarged. */
const WHOLE_DETAIL = 2;

type Size = { width: number; height: number };

type Props = {
  source: PhotoSource;
  /** What the photograph shows. Omitted when the text beside it already says so. */
  label?: string;
  /** The height a wide crop is centred on, in percent from the top. */
  focus?: number;
  /** Shows the uncropped photograph, for the full-screen viewer. */
  isWhole?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

/** The size at which a photograph just covers a block, or just fits inside it when it is shown whole. */
export function photoSize(source: PhotoSource, block: Size, isWhole = false): Size {
  const photo = Asset.resolveAssetSource(source);
  if (!photo?.width || !photo.height) return block;
  const fit = isWhole ? Math.min : Math.max;
  const scale = fit(block.width / photo.width, block.height / photo.height);
  return { width: photo.width * scale, height: photo.height * scale };
}

/**
 * The files are full-size originals. Giving the picture its own frame inside the block lets the system
 * decode it at that size, instead of opening tens of megapixels for a small card.
 */
export function Photo({ source, label, focus = 50, isWhole = false, style, children }: Props) {
  const isUnavailable = usePhotosFail();
  const [hasFailed, setFailed] = useState(false);
  const [block, setBlock] = useState<Size | null>(null);

  return (
    <View
      style={[styles.block, isWhole && styles.bare, style]}
      onLayout={({ nativeEvent: { layout } }) => setBlock({ width: layout.width, height: layout.height })}
      accessible={label !== undefined}
      accessibilityRole={label === undefined ? undefined : 'image'}
      accessibilityLabel={label}
    >
      {isUnavailable || hasFailed ? (
        <View style={styles.missing}>
          <Icon name="image-outline" label="Photo unavailable" tone="ink3" />
          <View style={styles.slash} />
        </View>
      ) : block ? (
        <Image
          source={source}
          contentFit="cover"
          enforceEarlyResizing
          cachePolicy="memory-disk"
          transition={motion.image}
          onError={() => setFailed(true)}
          accessible={false}
          style={frameIn(block, photoSize(source, block, isWhole), focus, isWhole ? WHOLE_DETAIL : 1)}
        />
      ) : null}
      {children}
    </View>
  );
}

function frameIn(block: Size, photo: Size, focus: number, detail: number) {
  const width = photo.width * detail;
  const height = photo.height * detail;
  return {
    position: 'absolute',
    width,
    height,
    start: (block.width - width) / 2,
    top: ((block.height - height) * focus) / 100,
    transform: [{ scale: 1 / detail }],
  } as const;
}

const styles = StyleSheet.create({
  block: { backgroundColor: colors.sandDeep, overflow: 'hidden' },
  bare: { backgroundColor: colors.clear },
  missing: { ...cover, alignItems: 'center', justifyContent: 'center' },
  slash: {
    position: 'absolute',
    width: icon.regular * 1.3,
    height: border.focus,
    backgroundColor: colors.ink3,
    transform: [{ rotate: '45deg' }],
  },
});
