import { LiveProspects } from '@/lib/live';
import { LIVE } from '@/lib/store';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { atDailyCap } from '@/lib/dailyList';
import { checkedLabel } from '@/lib/fresh';
import { DAILY_CAP_MESSAGE } from '@/lib/plan';
import { useStore } from '@/lib/store';
import { STAGES, type Stage } from '@/lib/types';
import { Btn, T, useTheme } from '@/lib/ui';
import { ContactButtons } from '@/lib/contact';

function Prospects() {
  const t = useTheme();
  const r = useRouter();
  const { rows, list, plan, now } = useStore();
  const [q, setQ] = useState('');
  const [stage, setStage] = useState<Stage | 'all'>('all');
  const shown = rows.filter((p) => (stage === 'all' || p.stage === stage) && `${p.company} ${p.contact}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
      <TextInput accessibilityLabel="Search" value={q} onChangeText={setQ} placeholder="Search company or contact" placeholderTextColor={t.sub} style={{ minHeight: 56, borderWidth: 2, borderColor: t.border, borderRadius: 14, paddingHorizontal: 14, fontSize: 18, color: t.text, backgroundColor: t.card }} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {(['all', ...STAGES] as const).map((s) => (
          <Pressable key={s} accessibilityRole="button" onPress={() => setStage(s)} style={{ minHeight: 44, paddingHorizontal: 14, justifyContent: 'center', borderRadius: 22, borderWidth: 2, borderColor: t.accent, backgroundColor: stage === s ? t.accent : 'transparent' }}>
            <T style={{ fontSize: 16, fontWeight: '700', color: stage === s ? '#fff' : t.accent }}>{s}</T>
          </Pressable>
        ))}
      </View>
      {shown.map((p) => (
        <Pressable key={p.id} accessibilityRole="button" onPress={() => r.push(`/prospect/${p.id}`)} style={{ backgroundColor: t.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: t.border, gap: 6 }}>
          <T style={{ fontSize: 20, fontWeight: '700' }}>{p.company}</T>
          <T>{p.contact}, {p.role}</T>
          <T style={{ color: t.sub }}>{p.stage} · {p.lastTouchMs ? `touched ${Math.floor((now - p.lastTouchMs) / 86_400_000)}d ago` : 'not touched yet'}</T>
          <T style={{ color: t.sub, fontSize: 15 }}>{checkedLabel(p.checkedAtMs, now)}</T>
          <ContactButtons phone={p.phone} email={p.email} />
        </Pressable>
      ))}
      {shown.length === 0 ? <T style={{ color: t.sub }}>Nothing matches.</T> : null}
      {atDailyCap(list, plan) ? (
        <View style={{ backgroundColor: t.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: t.border }}>
          <T>{DAILY_CAP_MESSAGE}</T>
          <Btn label="See unlimited" kind="ghost" onPress={() => r.push('/unlimited')} />
        </View>
      ) : null}
    </ScrollView>
  );
}

export default LIVE ? LiveProspects : Prospects;
