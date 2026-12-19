import { LiveToday } from '@/lib/live';
import { LIVE } from '@/lib/store';
import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { checkedLabel } from '@/lib/fresh';
import { DAILY_CAP_MESSAGE, HEADLINE } from '@/lib/plan';
import { atDailyCap } from '@/lib/dailyList';
import { useStore } from '@/lib/store';
import { Btn, T, useTheme } from '@/lib/ui';

const DAY = 86_400_000;
function Today() {
  const t = useTheme();
  const r = useRouter();
  const { rows, list, plan, now, signOut } = useStore();
  const fresh = rows.filter((p) => list.todayIds.includes(p.id));
  const due = rows.filter((p) => p.stage !== 'won' && p.stage !== 'lost' && p.lastTouchMs !== null && now - p.lastTouchMs >= 3 * DAY);
  const open = rows.filter((p) => p.stage !== 'won' && p.stage !== 'lost').length;
  const card = { backgroundColor: t.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: t.border, gap: 6 };
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, gap: 14 }}>
      <T style={{ fontSize: 22, fontWeight: '800', color: t.accent }}>{HEADLINE}</T>
      <View style={card}>
        <T style={{ color: t.sub }}>Open pipeline</T>
        <T style={{ fontSize: 56, fontWeight: '800' }}>{open}</T>
      </View>
      <T style={{ fontSize: 22, fontWeight: '700' }}>New today ({fresh.length})</T>
      {fresh.map((p) => (
        <View key={p.id} style={card}>
          <T style={{ fontWeight: '700' }}>{p.company}</T>
          <T style={{ color: t.sub }}>{p.source}, {p.metro}</T>
          <T style={{ color: t.sub, fontSize: 15 }}>{checkedLabel(p.checkedAtMs, now)}</T>
          <Btn label="Open" kind="ghost" onPress={() => r.push(`/prospect/${p.id}`)} />
        </View>
      ))}
      {atDailyCap(list, plan) ? (
        <View style={card}>
          <T>{DAILY_CAP_MESSAGE}</T>
          <Btn label="See unlimited" kind="ghost" onPress={() => r.push('/unlimited')} />
        </View>
      ) : null}
      <T style={{ fontSize: 22, fontWeight: '700' }}>Follow-ups due ({due.length})</T>
      {due.map((p) => (
        <View key={p.id} style={card}>
          <T style={{ fontWeight: '700' }}>{p.company}</T>
          <T style={{ color: t.sub }}>Last touch {Math.floor((now - (p.lastTouchMs ?? now)) / DAY)} days ago</T>
          <Btn label="Open" kind="ghost" onPress={() => r.push(`/prospect/${p.id}`)} />
        </View>
      ))}
      <Btn label="Sign out" kind="ghost" onPress={() => { signOut(); r.replace('/sign-in'); }} />
    </ScrollView>
  );
}

export default LIVE ? LiveToday : Today;
