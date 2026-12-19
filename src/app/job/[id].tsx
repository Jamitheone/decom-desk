import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { estimate } from '@/lib/estimate';
import { CHECKLIST, useStore } from '@/lib/store';
import { T, useTheme } from '@/lib/ui';

export default function Job() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { jobs, toggleCheck } = useStore();
  const j = jobs.find((x) => x.id === id);
  const nav = useNavigation();
  const name = j?.name;
  useEffect(() => { if (name) nav.setOptions({ title: name }); }, [name]);
  if (!j) return <T style={{ padding: 24 }}>Job not found.</T>;
  const e = estimate(j.squareFeet, j.workstations);
  const facts: [string, string][] = [
    ['Square feet', j.squareFeet.toLocaleString('en-US')], ['Floors', String(j.floors)], ['Workstations', String(j.workstations)],
    ['Freight elevator', j.freightElevator ? 'Yes' : 'No'], ['Dock', j.dock ? 'Yes' : 'No'], ['Dates', `${j.start} to ${j.end}`],
  ];
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      {facts.map(([k, v]) => (
        <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <T style={{ color: t.sub }}>{k}</T>
          <T style={{ fontWeight: '700', flexShrink: 1 }}>{v}</T>
        </View>
      ))}
      <T style={{ color: t.sub }}>Rough estimate: {e.crewDays} crew days of {e.crewSize}, {e.trucks} trucks.</T>
      <T style={{ fontSize: 22, fontWeight: '700' }}>Walkthrough checklist</T>
      {CHECKLIST.map((k) => (
        <Pressable key={k} accessibilityRole="checkbox" accessibilityState={{ checked: !!j.done[k] }} onPress={() => toggleCheck(j.id, k)} style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: t.card, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: t.border }}>
          <T style={{ fontSize: 26 }}>{j.done[k] ? '☑' : '☐'}</T>
          <T style={{ flex: 1 }}>{k}</T>
        </Pressable>
      ))}
    </ScrollView>
  );
}
