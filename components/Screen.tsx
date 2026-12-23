import { router, useNavigation, useScrollToTop } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  RefreshControl,
  StatusBar,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  interpolate,
  Extrapolation,
  runOnJS,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { border, colors, layout, motion, space } from '../theme';
import { IconButton } from './IconButton';
import { KeyboardScope, useKeyboardReveal } from './KeyboardScope';
import { Logo } from './Logo';
import { Masthead } from './Masthead';
import { OfflineBanner } from './OfflineBanner';
import { Text } from './Text';
import { Toast } from './Toast';

const HAIRLINE_AT = 8;
const COLLAPSE_AT = 56;
const END_WITHIN = 240;

type Scope = {
  /** Safe areas, for full-bleed content that places itself over a photograph. */
  safeTop: number;
  safeBottom: number;
  /** Space the last item needs below it to stay clear of the bar. */
  bottomInset: number;
  scrollY: SharedValue<number>;
  onScroll: ReturnType<typeof useAnimatedScrollHandler>;
};

const ScreenContext = createContext<Scope | null>(null);

export function useScreen(): Scope {
  const scope = useContext(ScreenContext);
  if (!scope) throw new Error('useScreen must be used inside Screen');
  return scope;
}

type Props = {
  children: ReactNode;
  title?: string;
  /** The logo stands where the title would. */
  isBranded?: boolean;
  caption?: string;
  /** bar: title and back · collapsing: floating buttons that become a bar · none: content only. */
  nav?: 'bar' | 'collapsing' | 'none';
  /** Defaults to the previous screen. Null leaves the bar without a back button. */
  onBack?: (() => void) | null;
  /** While something is being confirmed there is no way back, by button or by swipe. */
  isLocked?: boolean;
  end?: ReactNode;
  /** The end slot of the collapsing bar while it still floats over the photograph. */
  floatingEnd?: ReactNode;
  /** Opens the page with a band of the identity, which scrolls away with the content. */
  masthead?: ReactNode;
  /** full: two rows of tiles, with nothing written on them. */
  mastheadPattern?: 'night' | 'full';
  /** How far the content climbs onto that band. */
  overlap?: number;
  pinned?: ReactNode;
  sticky?: ReactNode;
  isTab?: boolean;
  isFullBleed?: boolean;
  isScrollable?: boolean;
  /** Pull to refresh. The screen answers with skeletons, so the native spinner is dismissed at once. */
  onRefresh?: () => void;
  onEndReached?: () => void;
  contentStyle?: StyleProp<ViewStyle>;
};

export function Screen({
  children,
  title,
  isBranded = false,
  caption,
  nav = 'bar',
  onBack = router.back,
  isLocked = false,
  end,
  floatingEnd,
  masthead,
  mastheadPattern,
  overlap = 0,
  pinned,
  sticky,
  isTab = false,
  isFullBleed = false,
  isScrollable = true,
  onRefresh,
  onEndReached,
  contentStyle,
}: Props) {
  const hasMasthead = Boolean(masthead ?? mastheadPattern);
  const insets = useSafeAreaInsets();
  const scroll = useAnimatedRef<Animated.ScrollView>();
  const scrollY = useSharedValue(0);
  const [stickyHeight, setStickyHeight] = useState(0);
  const [navHeight, setNavHeight] = useState(0);
  const reveal = useKeyboardReveal(scroll, scrollY, stickyHeight);

  const toTop = useRef<{ scrollToTop: () => void }>(null);
  toTop.current = { scrollToTop: () => scroll.current?.scrollTo({ y: 0, animated: true }) };
  useScrollToTop(toTop);

  const navigation = useNavigation();
  useEffect(() => {
    if (!isLocked) return;
    navigation.setOptions({ gestureEnabled: false });
    return () => navigation.setOptions({ gestureEnabled: true });
  }, [isLocked, navigation]);

  const isNearEnd = useSharedValue(false);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
    if (!onEndReached) return;
    const left = event.contentSize.height - event.layoutMeasurement.height - event.contentOffset.y;
    const isNear = left < END_WITHIN;
    if (isNear && !isNearEnd.value) runOnJS(onEndReached)();
    isNearEnd.value = isNear;
  });

  const safeBottom = isTab ? 0 : insets.bottom;
  const bottomInset = (sticky ? stickyHeight : safeBottom) + layout.barGap;
  const scope = useMemo(
    () => ({ safeTop: insets.top, safeBottom, bottomInset, scrollY, onScroll }),
    [insets.top, safeBottom, bottomInset, scrollY, onScroll],
  );

  const hairline = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [HAIRLINE_AT, HAIRLINE_AT + space.s8], [0, 1], Extrapolation.CLAMP),
  }));

  /** A screen put away behind another can report zero. Taking it would shorten the page and lose its place. */
  const measureSticky = useCallback(({ nativeEvent }: LayoutChangeEvent) => {
    const height = Math.round(nativeEvent.layout.height);
    if (height > 0) setStickyHeight(height);
  }, []);
  const measureNav = useCallback(
    ({ nativeEvent }: LayoutChangeEvent) => setNavHeight(Math.round(nativeEvent.layout.height)),
    [],
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle={hasMasthead || isFullBleed ? 'light-content' : 'dark-content'} />
      {hasMasthead ? <View style={styles.backdrop} /> : null}
      {!isFullBleed && (
        <View style={[{ paddingTop: insets.top }, hasMasthead && styles.night]} onLayout={measureNav}>
          {nav === 'bar' && (
            <NavBar
              title={title}
              isBranded={isBranded}
              caption={caption}
              onBack={onBack}
              isLocked={isLocked}
              end={end}
            />
          )}
          {pinned}
          {nav !== 'collapsing' && !hasMasthead && <Animated.View style={[styles.hairline, hairline]} />}
        </View>
      )}

      {nav === 'collapsing' && (
        <CollapsingNav
          title={title}
          top={insets.top}
          scrollY={scrollY}
          onBack={onBack}
          end={end}
          floatingEnd={floatingEnd}
        />
      )}

      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        <View style={styles.fill}>
          <ScreenContext.Provider value={scope}>
            <KeyboardScope value={reveal}>
              {isScrollable ? (
                <Animated.ScrollView
                  ref={scroll}
                  onScroll={onScroll}
                  scrollEventThrottle={16}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  keyboardDismissMode="interactive"
                  contentContainerStyle={hasMasthead ? styles.grow : [{ paddingBottom: bottomInset }, contentStyle]}
                  refreshControl={
                    onRefresh ? (
                      <RefreshControl
                        refreshing={false}
                        onRefresh={onRefresh}
                        tintColor={hasMasthead ? colors.onNight : colors.ink3}
                      />
                    ) : undefined
                  }
                >
                  {hasMasthead ? (
                    <>
                      <Masthead pattern={mastheadPattern} overlap={overlap}>
                        {masthead}
                      </Masthead>
                      <View style={styles.page}>
                        <View style={[{ marginTop: -overlap, paddingBottom: bottomInset }, contentStyle]}>{children}</View>
                      </View>
                    </>
                  ) : (
                    children
                  )}
                </Animated.ScrollView>
              ) : (
                children
              )}
            </KeyboardScope>
          </ScreenContext.Provider>
          {sticky ? (
            <View style={styles.sticky} onLayout={measureSticky}>
              {sticky}
            </View>
          ) : null}
          <Toast bottom={sticky ? stickyHeight : safeBottom} />
        </View>
      </KeyboardAvoidingView>

      <OfflineBanner
        top={nav === 'collapsing' ? insets.top + layout.nav : navHeight}
        floating={nav === 'collapsing' ? { scrollY, until: COLLAPSE_AT } : undefined}
      />
    </View>
  );
}

type BackProps = { onPress: () => void; surface?: 'plain' | 'floating'; isDisabled?: boolean };

const BackButton = (props: BackProps) => (
  <IconButton name="chevron-back-outline" label="Back" {...props} />
);

type NavBarProps = Pick<Props, 'title' | 'isBranded' | 'caption' | 'onBack' | 'isLocked' | 'end'>;

function NavBar({ title, isBranded, caption, onBack, isLocked, end }: NavBarProps) {
  return (
    <View style={styles.nav}>
      <View style={styles.navSide}>{onBack ? <BackButton onPress={onBack} isDisabled={isLocked} /> : null}</View>
      <View style={styles.navTitle}>
        {isBranded ? (
          <View style={styles.navLogo}>
            <Logo on="light" size="small" />
          </View>
        ) : null}
        {title ? (
          <Text variant="h3" align="center" numberOfLines={1} accessibilityRole="header">
            {title}
          </Text>
        ) : null}
        {caption ? (
          <Text variant="caption" tone="ink2" align="center" numberOfLines={2} style={styles.navCaption}>
            {caption}
          </Text>
        ) : null}
      </View>
      <View style={[styles.navSide, styles.navEnd]}>{end}</View>
    </View>
  );
}

function CollapsingNav({
  title,
  top,
  scrollY,
  onBack,
  end,
  floatingEnd,
}: Pick<Props, 'title' | 'end' | 'floatingEnd'> & {
  top: number;
  scrollY: SharedValue<number>;
  onBack: (() => void) | null;
}) {
  const isReduced = useReducedMotion();
  const [isCollapsed, setCollapsed] = useState(false);

  useAnimatedReaction(
    () => scrollY.value >= COLLAPSE_AT,
    (now, before) => {
      if (now !== before) runOnJS(setCollapsed)(now);
    },
  );

  const large = useAnimatedStyle(() => {
    const travel = interpolate(scrollY.value, [0, COLLAPSE_AT], [0, 1], Extrapolation.CLAMP);
    return {
      opacity: 1 - travel,
      transform: [{ scale: isReduced ? 1 : interpolate(travel, [0, 1], [1, motion.collapse]) }],
    };
  });
  const inline = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [COLLAPSE_AT / 2, COLLAPSE_AT], [0, 1], Extrapolation.CLAMP),
  }));

  return (
    <>
      <Animated.View
        style={[styles.floating, { top: top + space.s20 }, large]}
        pointerEvents={isCollapsed ? 'none' : 'box-none'}
        accessibilityElementsHidden={isCollapsed}
      >
        {onBack ? <BackButton onPress={onBack} surface="floating" /> : null}
        {floatingEnd}
      </Animated.View>
      <Animated.View
        style={[styles.inline, { paddingTop: top }, inline]}
        pointerEvents={isCollapsed ? 'auto' : 'none'}
        accessibilityElementsHidden={!isCollapsed}
      >
        <NavBar title={title} onBack={onBack} end={end} />
        <View style={styles.hairline} />
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.sand },
  fill: { flex: 1 },
  night: { backgroundColor: colors.night },
  /** What shows above the band when the page is pulled down. */
  backdrop: { position: 'absolute', top: 0, start: 0, end: 0, height: '50%', backgroundColor: colors.night },
  grow: { flexGrow: 1 },
  page: { flexGrow: 1, backgroundColor: colors.sand },
  hairline: {
    position: 'absolute',
    bottom: 0,
    start: 0,
    end: 0,
    height: border.line,
    backgroundColor: colors.line,
  },
  sticky: { position: 'absolute', start: 0, end: 0, bottom: 0 },
  nav: {
    minHeight: layout.nav,
    paddingHorizontal: space.s8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  navSide: { minWidth: space.s64, alignItems: 'flex-start' },
  navEnd: { alignItems: 'flex-end' },
  navTitle: { flex: 1 },
  navLogo: { alignItems: 'center' },
  navCaption: { marginTop: -space.s4 },
  floating: {
    position: 'absolute',
    zIndex: 1,
    start: layout.gutter + space.s12,
    end: layout.gutter + space.s12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inline: { position: 'absolute', zIndex: 1, top: 0, start: 0, end: 0, backgroundColor: colors.sand },
});
