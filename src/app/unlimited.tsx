import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { HEADLINE, UNLIMITED_POINTS } from '@/lib/plan';
import { Btn, T, useTheme } from '@/lib/ui';

// Quiet sheet: no price yet, no countdown, nothing blocks what is already unlocked.
export default function Unlimited() {
  const t = useTheme();
  const r = useRouter();
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, gap: 14 }}>
      <T style={{ fontSize: 28, fontWeight: '800', color: t.accent }}>{HEADLINE}</T>
      <T style={{ fontSize: 22, fontWeight: '700' }}>Go unlimited</T>
      <View style={{ backgroundColor: t.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: t.border, gap: 10 }}>
        {UNLIMITED_POINTS.map((p) => (
          <T key={p}>{p}</T>
        ))}
      </View>
      <T style={{ color: t.sub }}>Unlimited is coming soon. Your 10 a day and everything you unlocked keep working.</T>
      <Btn label="Back" kind="ghost" onPress={() => (r.canGoBack() ? r.back() : r.replace('/today'))} />
    </ScrollView>
  );
}
