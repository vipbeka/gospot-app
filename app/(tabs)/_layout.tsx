import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '../../components/TabBar';
import { useStore } from '../../lib/storage';
import { colors, motion } from '../../theme';

export default function TabsLayout() {
  const hasSession = useStore((state) => state.session !== null);
  if (!hasSession) return <Redirect href="/welcome" />;

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        transitionSpec: {
          animation: 'timing',
          config: { duration: motion.tab.duration, easing: motion.tab.easing },
        },
        sceneStyle: { backgroundColor: colors.sand },
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="trips" />
      <Tabs.Screen name="dining" />
      <Tabs.Screen name="account" />
    </Tabs>
  );
}
