import { Pressable, Text, useColorScheme, type TextStyle } from 'react-native';

export const useTheme = () => {
  const dark = useColorScheme() === 'dark';
  return dark
    // chrome/navy/onNavySub are the fixed navy header (same in light+dark); chipOn/chipOnText are the in-body language chip.
    ? { bg: '#0e1116', card: '#1a1f27', text: '#f2f4f7', sub: '#9aa4b2', accent: '#4f9cf9', border: '#2a313c', chrome: '#c7ccd6', navy: '#0e1530', onNavySub: '#9aa4b2', chipOn: '#4f9cf9', chipOnText: '#ffffff' }
    : { bg: '#f4f6f9', card: '#ffffff', text: '#101828', sub: '#5b6573', accent: '#1d6fe0', border: '#d9dee6', chrome: '#c7ccd6', navy: '#0e1530', onNavySub: '#9aa4b2', chipOn: '#1d6fe0', chipOnText: '#ffffff' };
};

// Big tap targets (min 56 high), text scales with the system setting (no allowFontScaling=false anywhere).
export function Btn({ label, onPress, kind = 'solid', flex }: { label: string; onPress: () => void; kind?: 'solid' | 'ghost'; flex?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{ minHeight: 56, paddingHorizontal: 8, borderRadius: 14, justifyContent: 'center', alignItems: 'center', flex: flex ? 1 : undefined, backgroundColor: kind === 'solid' ? t.accent : 'transparent', borderWidth: 2, borderColor: t.accent }}>
      <Text style={{ color: kind === 'solid' ? '#fff' : t.accent, fontSize: 18, fontWeight: '700' }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{label}</Text>
    </Pressable>
  );
}

export function T({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  const t = useTheme();
  return <Text style={[{ color: t.text, fontSize: 18 }, style]}>{children}</Text>;
}
