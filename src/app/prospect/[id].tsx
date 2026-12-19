import { LiveDetail } from '@/lib/live';
import { LIVE } from '@/lib/store';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { ContactButtons } from '@/lib/contact';
import { checkedLabel } from '@/lib/fresh';
import { useStore } from '@/lib/store';
import { STAGES } from '@/lib/types';
import { Btn, T, useTheme } from '@/lib/ui';

function Detail() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { rows, now, addNote, moveStage, report } = useStore();
  const [text, setText] = useState('');
  const p = rows.find((x) => x.id === id);
  const nav = useNavigation();
  const company = p?.company;
  // render-time <Stack.Screen options> looped (React #185) on web, so set the title in a keyed effect
  useEffect(() => { if (company) nav.setOptions({ title: company }); }, [company]);
  if (!p) return <T style={{ padding: 24 }}>That row is gone. Rows that fail a re-check drop off the list.</T>;
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, gap: 14 }} keyboardShouldPersistTaps="handled">
      <T style={{ fontSize: 24, fontWeight: '800' }}>{p.company}</T>
      <T>{p.contact}, {p.role}</T>
      <T style={{ color: t.sub }}>{p.source}, {p.metro} · {checkedLabel(p.checkedAtMs, now)}</T>
      <ContactButtons phone={p.phone} email={p.email} />
      <T style={{ fontWeight: '700' }}>Stage</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {STAGES.map((s) => (
          <Pressable key={s} accessibilityRole="button" onPress={() => moveStage(p.id, s)} style={{ minHeight: 48, paddingHorizontal: 16, justifyContent: 'center', borderRadius: 24, borderWidth: 2, borderColor: t.accent, backgroundColor: p.stage === s ? t.accent : 'transparent' }}>
            <T style={{ fontSize: 16, fontWeight: '700', color: p.stage === s ? '#fff' : t.accent }}>{s}</T>
          </Pressable>
        ))}
      </View>
      <T style={{ fontWeight: '700' }}>Notes</T>
      <TextInput accessibilityLabel="Add a note" value={text} onChangeText={setText} placeholder="Type or dictate a note" placeholderTextColor={t.sub} multiline style={{ minHeight: 96, borderWidth: 2, borderColor: t.border, borderRadius: 14, padding: 14, fontSize: 18, color: t.text, backgroundColor: t.card, textAlignVertical: 'top' }} />
      <Btn label="Add note" onPress={() => { addNote(p.id, text); setText(''); }} />
      {p.notes.map((n, i) => (
        <View key={i} style={{ backgroundColor: t.card, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: t.border }}>
          <T style={{ color: t.sub, fontSize: 14 }}>{new Date(n.atMs).toISOString().slice(0, 10)}</T>
          <T>{n.text}</T>
        </View>
      ))}
      <Btn label="Report bad contact" kind="ghost" onPress={() => report(p.id)} />
    </ScrollView>
  );
}

export default LIVE ? LiveDetail : Detail;
