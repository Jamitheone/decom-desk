import { LiveSignIn } from '@/lib/live';
import { LIVE } from '@/lib/store';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HEADLINE } from '@/lib/plan';
import { MOCK_CODE, useStore } from '@/lib/store';
import { Btn, T, useTheme } from '@/lib/ui';

function SignIn() {
  const t = useTheme();
  const r = useRouter();
  const insets = useSafeAreaInsets();
  const { signIn } = useStore();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const input = { minHeight: 56, borderWidth: 2, borderColor: t.border, borderRadius: 14, paddingHorizontal: 14, fontSize: 20, color: t.text, backgroundColor: t.card };
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 24, paddingTop: insets.top + 24, gap: 16 }} keyboardShouldPersistTaps="handled">
      <T style={{ fontSize: 34, fontWeight: '800' }}>Decom Desk</T>
      <T style={{ fontSize: 22, fontWeight: '700', color: t.accent }}>{HEADLINE}</T>
      <T style={{ color: t.sub }}>Fresh decommission leads every day. Every row shows when it was last checked.</T>
      <TextInput accessibilityLabel="Email" value={email} onChangeText={setEmail} placeholder="Email" placeholderTextColor={t.sub} autoCapitalize="none" keyboardType="email-address" style={input} />
      <TextInput accessibilityLabel="6 digit code" value={code} onChangeText={setCode} placeholder="6 digit code" placeholderTextColor={t.sub} keyboardType="number-pad" maxLength={6} style={input} />
      <T style={{ color: t.sub, fontSize: 15 }}>Demo build: the code is {MOCK_CODE}. No password to remember.</T>
      {err ? <T style={{ color: '#d92d20' }}>{err}</T> : null}
      <Btn label="Sign in" onPress={() => (email.includes('@') && signIn(code) ? r.replace('/today') : setErr('Enter your email and the 6 digit code.'))} />
    </ScrollView>
  );
}

export default LIVE ? LiveSignIn : SignIn;
