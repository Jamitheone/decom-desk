import { Redirect, Tabs } from 'expo-router';
import { LIVE, useStore } from '@/lib/store';
import { useTheme } from '@/lib/ui';

export default function TabsLayout() {
  const t = useTheme();
  const { ready, signedIn } = useStore();
  if (ready && !signedIn) return <Redirect href="/sign-in" />;
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: t.accent, tabBarLabelStyle: { fontSize: 15, fontWeight: '700' }, tabBarStyle: { minHeight: 64, backgroundColor: t.card }, headerStyle: { backgroundColor: t.card }, headerTintColor: t.text }}>
      <Tabs.Screen name="today" options={{ title: 'Today' }} />
      <Tabs.Screen name="prospects" options={{ title: 'Prospects' }} />
      <Tabs.Screen name="jobs" options={{ title: 'Jobs', href: LIVE ? null : undefined }} />
    </Tabs>
  );
}
