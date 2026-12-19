import { useRouter } from 'expo-router';
import { Pressable, ScrollView } from 'react-native';
import { estimate } from '@/lib/estimate';
import { useStore } from '@/lib/store';
import { T, useTheme } from '@/lib/ui';

export default function Jobs() {
  const t = useTheme();
  const r = useRouter();
  const { jobs } = useStore();
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      {jobs.map((j) => {
        const e = estimate(j.squareFeet, j.workstations);
        return (
          <Pressable key={j.id} accessibilityRole="button" onPress={() => r.push(`/job/${j.id}`)} style={{ backgroundColor: t.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: t.border, gap: 6 }}>
            <T style={{ fontSize: 20, fontWeight: '700' }}>{j.name}</T>
            <T>{j.squareFeet.toLocaleString('en-US')} sq ft, {j.workstations} workstations</T>
            <T style={{ color: t.sub }}>{j.start} to {j.end}</T>
            <T style={{ color: t.sub }}>About {e.crewDays} crew days, {e.trucks} trucks (rough)</T>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
