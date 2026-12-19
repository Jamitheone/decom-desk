// Live mode (EXPO_PUBLIC_API_BASE set): read-only screens fed by a read-only backend API. No writes, nothing mocked.
import { Redirect, useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ContactButtons } from './contact';
import { HEADLINE } from './plan';
import { API_BASE, useStore } from './store';
import { STAGES, type Prospect, type Stage } from './types';
import { Btn, T, useTheme } from './ui';

const DAY = 86_400_000;
const stageLabel = (p: Prospect) => p.stageName || p.stage;
const touched = (p: Prospect) => (p.lastTouchMs ? `touched ${Math.max(0, Math.floor((Date.now() - p.lastTouchMs) / DAY))}d ago` : 'not touched yet');
const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

function useApi<D>(path: string) {
  const { token, setToken, ready } = useStore();
  const [data, setData] = useState<D | null>(null);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const load = useCallback(async () => {
    if (!ready || !token) return; // wait for the saved token to load, never call with none
    try {
      const res = await fetch(`${API_BASE}/api${path}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 401) return setToken(null);
      if (!res.ok) throw new Error('bad');
      setData(await res.json());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [path, token, ready]);
  useEffect(() => { load(); }, [load]);
  const refresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };
  return { data, failed, refresh, refreshControl: <RefreshControl refreshing={refreshing} onRefresh={refresh} /> };
}

function Page({ failed, hasData, children, refreshControl }: { failed: boolean; hasData: boolean; children: React.ReactNode; refreshControl: React.ReactElement<any> }) {
  const t = useTheme();
  const { signedIn, ready } = useStore();
  if (ready && !signedIn) return <Redirect href="/sign-in" />;
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, gap: 14 }} refreshControl={refreshControl as any} keyboardShouldPersistTaps="handled">
      {failed ? <T style={{ color: '#d92d20', fontWeight: '700' }}>Could not load, pull down to try again</T> : null}
      {!hasData && !failed ? <T style={{ color: t.sub }}>Loading...</T> : null}
      {hasData ? children : null}
    </ScrollView>
  );
}

export function LiveSignIn() {
  const t = useTheme();
  const r = useRouter();
  const insets = useSafeAreaInsets();
  const { setToken } = useStore();
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/api/session`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
      if (!res.ok) throw new Error('bad');
      setToken((await res.json()).token);
      r.replace('/today');
    } catch {
      setErr('That code did not work. Check the text message and try again.');
    }
    setBusy(false);
  };
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 24, paddingTop: insets.top + 24, gap: 16 }} keyboardShouldPersistTaps="handled">
      <T style={{ fontSize: 34, fontWeight: '800' }}>Decom Desk</T>
      <T style={{ fontSize: 22, fontWeight: '700', color: t.accent }}>{HEADLINE}</T>
      <T style={{ color: t.sub }}>Type the code from your text message. You only do this once.</T>
      <TextInput accessibilityLabel="Invite code" value={code} onChangeText={setCode} placeholder="Invite code" placeholderTextColor={t.sub} autoCapitalize="none" autoCorrect={false} style={{ minHeight: 72, borderWidth: 2, borderColor: t.border, borderRadius: 14, paddingHorizontal: 16, fontSize: 26, color: t.text, backgroundColor: t.card }} />
      {err ? <T style={{ color: '#d92d20' }}>{err}</T> : null}
      <Btn label={busy ? 'Checking...' : 'Sign in'} onPress={go} />
    </ScrollView>
  );
}

export function LiveToday() {
  const t = useTheme();
  const r = useRouter();
  const { signOut } = useStore();
  const { data, failed, refreshControl } = useApi<{ openCount: number; openValue: number; recent: Prospect[] }>('/today');
  const card = { backgroundColor: t.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: t.border, gap: 6 };
  return (
    <Page failed={failed} hasData={!!data} refreshControl={refreshControl}>
      <T style={{ fontSize: 22, fontWeight: '800', color: t.accent }}>{HEADLINE}</T>
      <View style={card}>
        <T style={{ color: t.sub }}>Open pipeline</T>
        <T style={{ fontSize: 56, fontWeight: '800' }}>{data?.openCount}</T>
        {data?.openValue ? <T style={{ color: t.sub }}>{money(data.openValue)} in play</T> : null}
      </View>
      <T style={{ fontSize: 22, fontWeight: '700' }}>Newest</T>
      {data?.recent.map((p) => (
        <View key={p.id} style={card}>
          <T style={{ fontWeight: '700' }}>{p.company}</T>
          <T style={{ color: t.sub }}>{stageLabel(p)}{p.source ? `, ${p.source}` : ''}</T>
          <Btn label="Open" kind="ghost" onPress={() => r.push(`/prospect/${p.id}`)} />
        </View>
      ))}
      <Btn label="Sign out" kind="ghost" onPress={() => { signOut(); r.replace('/sign-in'); }} />
    </Page>
  );
}

export function LiveProspects() {
  const t = useTheme();
  const r = useRouter();
  const { data, failed, refreshControl } = useApi<Prospect[]>('/prospects');
  const [q, setQ] = useState('');
  const [stage, setStage] = useState<Stage | 'all'>('all');
  const needle = q.toLowerCase();
  const shown = (data ?? []).filter((p) => (stage === 'all' || p.stage === stage) && `${p.company} ${p.contact}`.toLowerCase().includes(needle));
  return (
    <Page failed={failed} hasData={!!data} refreshControl={refreshControl}>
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
          {p.contact ? <T>{p.contact}</T> : null}
          <T style={{ color: t.sub }}>{stageLabel(p)} · {touched(p)}</T>
          <ContactButtons phone={p.phone} email={p.email} />
        </Pressable>
      ))}
      {shown.length === 0 ? <T style={{ color: t.sub }}>Nothing matches.</T> : null}
    </Page>
  );
}

export function LiveDetail() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: p, failed, refreshControl } = useApi<Prospect>(`/prospect?id=${encodeURIComponent(String(id))}`);
  const nav = useNavigation();
  useEffect(() => { if (p) nav.setOptions({ title: p.company }); }, [p?.company]);
  return (
    <Page failed={failed} hasData={!!p} refreshControl={refreshControl}>
      {p ? (
        <>
          <T style={{ fontSize: 24, fontWeight: '800' }}>{p.company}</T>
          {p.contact ? <T>{p.contact}</T> : null}
          <T style={{ color: t.sub }}>{stageLabel(p)}{p.source ? `, ${p.source}` : ''}</T>
          <ContactButtons phone={p.phone} email={p.email} />
          <T style={{ fontWeight: '700' }}>Notes</T>
          {p.notes.length === 0 ? <T style={{ color: t.sub }}>No notes yet.</T> : null}
          {p.notes.map((n, i) => (
            <View key={i} style={{ backgroundColor: t.card, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: t.border }}>
              <T style={{ color: t.sub, fontSize: 14 }}>{new Date(n.atMs).toISOString().slice(0, 10)}</T>
              <T>{n.text}</T>
            </View>
          ))}
        </>
      ) : null}
    </Page>
  );
}
