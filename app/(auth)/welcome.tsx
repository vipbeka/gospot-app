import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { Logo } from '../../components/Logo';
import { PageDots } from '../../components/PageDots';
import { Pager } from '../../components/Pager';
import { Photo } from '../../components/Photo';
import { PrimaryButton } from '../../components/PrimaryButton';
import { Screen, useScreen } from '../../components/Screen';
import { Text, useLineLimit } from '../../components/Text';
import { TextButton } from '../../components/TextButton';
import { welcomePhotos } from '../../data/properties';
import { signInAsGuest } from '../../lib/storage';
import { colors, cover, gradients, layout, motion, space, type } from '../../theme';

const titles = [
  'Chosen houses\non the Red\u00A0Sea',
  'Hotel restaurants and trips, booked before you arrive',
  'Book in a minute, cancel free up to 48\u00A0hours before',
];

const DOTS_RISE = space.s48 * 2;
const TITLE_LINES = 3;
/** How far above the title the photograph begins to darken. */
const SHADE_RISE = space.s64 * 3;

export default function Welcome() {
  return (
    <Screen nav="none" isFullBleed isScrollable={false}>
      <Intro />
    </Screen>
  );
}

function Intro() {
  const { safeTop, safeBottom } = useScreen();
  const [page, setPage] = useState(0);
  const progress = useSharedValue(0);
  const isLast = page === titles.length - 1;
  const floor = Math.max(safeBottom, space.s16);
  const dotsBottom = floor + DOTS_RISE;

  const browse = () => {
    signInAsGuest();
    router.replace('/');
  };

  return (
    <View style={styles.root}>
      <View style={[styles.top, { top: safeTop + space.s24 }]} pointerEvents="box-none">
        <Logo />
        {isLast ? null : (
          <TextButton label="Skip" spoken="Skip and browse as a guest" variant="sm" tone="onNight" onPress={browse} />
        )}
      </View>

      <Pager
        count={titles.length}
        index={page}
        onIndexChange={setPage}
        progress={progress}
        style={cover}
        renderPage={(index) => <Page index={index} titleBottom={dotsBottom + layout.dot + space.s32} />}
      />

      <View style={[styles.dots, { bottom: dotsBottom - (layout.hit - layout.dot) / 2 }]}>
        <PageDots
          count={titles.length}
          index={page}
          progress={progress}
          onNext={isLast ? undefined : () => setPage(page + 1)}
        />
      </View>

      <Actions isShown={isLast} height={dotsBottom} floor={floor} onBrowse={browse} />
    </View>
  );
}

type PageProps = { index: number; titleBottom: number };

/** A photograph and its title. The shade follows the title, however many lines it takes. */
function Page({ index, titleBottom }: PageProps) {
  const { height } = useWindowDimensions();
  const lines = useLineLimit(TITLE_LINES);
  const [titleHeight, setTitleHeight] = useState<number>(TITLE_LINES * type.display.lineHeight);
  const titleTop = height - titleBottom - titleHeight;

  return (
    <Photo source={welcomePhotos[index]} style={{ height }}>
      <LinearGradient
        colors={gradients.welcome.colors}
        locations={[0, Math.max(0, titleTop - SHADE_RISE) / height, titleTop / height, 1]}
        style={cover}
      />
      <View
        style={[styles.title, { bottom: titleBottom }]}
        onLayout={({ nativeEvent }) => setTitleHeight(nativeEvent.layout.height)}
      >
        <Text variant="display" tone="onNight" numberOfLines={lines} accessibilityRole="header">
          {titles[index]}
        </Text>
      </View>
    </Photo>
  );
}

type ActionsProps = { isShown: boolean; height: number; floor: number; onBrowse: () => void };

function Actions({ isShown, height, floor, onBrowse }: ActionsProps) {
  const isReduced = useReducedMotion();
  const shown = useSharedValue(0);

  useEffect(() => {
    shown.value = withTiming(isShown ? 1 : 0, isReduced ? motion.reduced : motion.sticky);
  }, [isReduced, isShown, shown]);

  const rise = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: isReduced ? 0 : (1 - shown.value) * motion.sticky.rise }],
  }));

  return (
    <Animated.View
      style={[styles.actions, { height, paddingBottom: floor - space.s16 }, rise]}
      pointerEvents={isShown ? 'auto' : 'none'}
      accessibilityElementsHidden={!isShown}
      importantForAccessibility={isShown ? 'auto' : 'no-hide-descendants'}
    >
      <PrimaryButton label="Continue" isOnPhoto onPress={() => router.push('/phone')} />
      <TextButton label="Browse as a guest" variant="sm" tone="onNight" onPress={onBrowse} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  title: { position: 'absolute', start: layout.gutter, end: layout.gutter },
  top: {
    position: 'absolute',
    zIndex: 1,
    start: layout.gutter,
    end: layout.gutter,
    minHeight: layout.hit,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dots: { position: 'absolute', start: 0, end: 0, alignItems: 'center' },
  actions: {
    position: 'absolute',
    start: layout.gutter,
    end: layout.gutter,
    bottom: 0,
    justifyContent: 'flex-end',
  },
});
