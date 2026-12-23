import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { StyleSheet, View } from 'react-native';

import type { IconName } from '../data/types';
import { isPast } from '../lib/mock-api';
import { useStore } from '../lib/storage';
import { border, colors, layout, radius, space } from '../theme';
import { Icon } from './Icon';
import { Pressable } from './Pressable';
import { Text } from './Text';

const tabs: Record<string, { label: string; icon: IconName; activeIcon: IconName }> = {
  index: { label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  trips: { label: 'Trips', icon: 'briefcase-outline', activeIcon: 'briefcase' },
  dining: { label: 'Dining', icon: 'restaurant-outline', activeIcon: 'restaurant' },
  account: { label: 'Account', icon: 'person-outline', activeIcon: 'person' },
};

export function TabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const upcoming = useStore((current) => current.bookings.filter((booking) => !isPast(booking)).length);

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom }]} accessibilityRole="tablist">
      {state.routes.map((route, index) => {
        const tab = tabs[route.name];
        const isActive = state.index === index;
        const tone = isActive ? 'night' : 'ink3';
        const badge = route.name === 'trips' ? upcoming : 0;

        const press = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!isActive && !event.defaultPrevented) navigateToTab(route.key);
        };

        return (
          <Pressable
            key={route.key}
            role="tab"
            label={badge > 0 ? `${tab.label}, ${badge} upcoming` : tab.label}
            state={{ selected: isActive }}
            haptic={isActive ? undefined : 'selection'}
            isRepeatable
            onPress={press}
            style={styles.item}
          >
            <View>
              <Icon name={isActive ? tab.activeIcon : tab.icon} label={tab.label} tone={tone} />
              {badge > 0 ? (
                <View style={styles.badge}>
                  <Text variant="overline" tone="night" align="center" tabular>
                    {badge}
                  </Text>
                </View>
              ) : null}
            </View>
            <Text variant="caption" tone={tone} align="center" numberOfLines={1}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.sand,
    borderTopWidth: border.line,
    borderTopColor: colors.line,
    flexDirection: 'row',
  },
  item: {
    flex: 1,
    minHeight: layout.tabBar,
    paddingVertical: space.s4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -space.s4,
    end: -space.s16,
    minWidth: space.s20,
    minHeight: space.s20,
    paddingHorizontal: space.s4,
    borderRadius: radius.chip,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
