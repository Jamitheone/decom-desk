// Drawn icons: plain Views, no icon package, crisp at any size and in both themes.
// `cut` is the colour behind the icon, used for the parts that are punched out of the solid shape.
import { View } from 'react-native';

export type IconName = 'phone' | 'chat' | 'mail' | 'today' | 'list' | 'back' | 'alert' | 'mark' | 'search';

export function Icon({ name, size = 24, color, cut }: { name: IconName; size?: number; color: string; cut: string }) {
  const s = size;
  const abs = { position: 'absolute' as const };
  const box = { width: s, height: s, alignItems: 'center' as const, justifyContent: 'center' as const };
  if (name === 'phone')
    return (
      <View style={box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={{ width: s * 0.58, height: s * 0.94, borderRadius: s * 0.16, backgroundColor: color }}>
          <View style={{ ...abs, top: s * 0.1, left: s * 0.07, right: s * 0.07, bottom: s * 0.22, borderRadius: s * 0.05, backgroundColor: cut }} />
          <View style={{ ...abs, bottom: s * 0.07, alignSelf: 'center', width: s * 0.14, height: s * 0.06, borderRadius: s, backgroundColor: cut }} />
        </View>
      </View>
    );
  if (name === 'chat')
    return (
      <View style={box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={{ width: s * 0.96, height: s * 0.7, borderRadius: s * 0.22, backgroundColor: color, marginBottom: s * 0.1, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: s * 0.07 }}>
          {[0, 1, 2].map((i) => <View key={i} style={{ width: s * 0.1, height: s * 0.1, borderRadius: s, backgroundColor: cut }} />)}
        </View>
        <View style={{ ...abs, left: s * 0.16, top: s * 0.6, width: s * 0.26, height: s * 0.26, backgroundColor: color, transform: [{ rotate: '45deg' }] }} />
      </View>
    );
  if (name === 'mail')
    return (
      <View style={box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={{ width: s * 0.98, height: s * 0.72, borderRadius: s * 0.14, backgroundColor: color, overflow: 'hidden' }}>
          <View style={{ ...abs, left: s * 0.24, top: -s * 0.26, width: s * 0.5, height: s * 0.5, borderRightWidth: Math.max(2, s * 0.08), borderBottomWidth: Math.max(2, s * 0.08), borderColor: cut, transform: [{ rotate: '45deg' }] }} />
        </View>
      </View>
    );
  if (name === 'today')
    return (
      <View style={{ ...box, flexDirection: 'row', flexWrap: 'wrap', gap: s * 0.12, padding: s * 0.06 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {[0, 1, 2, 3].map((i) => <View key={i} style={{ width: s * 0.38, height: s * 0.38, borderRadius: s * 0.1, backgroundColor: color, opacity: i === 3 ? 0.55 : 1 }} />)}
      </View>
    );
  if (name === 'list')
    return (
      <View style={{ ...box, gap: s * 0.16 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {[0.9, 0.9, 0.9].map((w, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: s * 0.12, width: s * w }}>
            <View style={{ width: s * 0.17, height: s * 0.17, borderRadius: s, backgroundColor: color }} />
            <View style={{ flex: 1, height: s * 0.17, borderRadius: s, backgroundColor: color }} />
          </View>
        ))}
      </View>
    );
  if (name === 'back')
    return (
      <View style={box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={{ width: s * 0.5, height: s * 0.5, marginLeft: s * 0.18, borderLeftWidth: Math.max(2.5, s * 0.14), borderBottomWidth: Math.max(2.5, s * 0.14), borderColor: color, borderBottomLeftRadius: 2, transform: [{ rotate: '45deg' }] }} />
      </View>
    );
  if (name === 'search')
    return (
      <View style={box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={{ width: s * 0.62, height: s * 0.62, borderRadius: s, borderWidth: Math.max(2, s * 0.12), borderColor: color, marginRight: s * 0.1, marginBottom: s * 0.1 }} />
        <View style={{ ...abs, width: s * 0.3, height: Math.max(2, s * 0.12), borderRadius: s, backgroundColor: color, right: s * 0.06, bottom: s * 0.17, transform: [{ rotate: '45deg' }] }} />
      </View>
    );
  if (name === 'alert')
    return (
      <View style={{ ...box }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={{ width: s, height: s, borderRadius: s, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: s * 0.12, height: s * 0.36, borderRadius: s, backgroundColor: cut, marginBottom: s * 0.08 }} />
          <View style={{ ...abs, bottom: s * 0.2, width: s * 0.13, height: s * 0.13, borderRadius: s, backgroundColor: cut }} />
        </View>
      </View>
    );
  // mark: the app logo, a desk made of three bars narrowing like a pipeline
  return (
    <View style={{ width: s, height: s, borderRadius: s * 0.26, backgroundColor: color, alignItems: 'center', justifyContent: 'center', gap: s * 0.09 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {[0.58, 0.44, 0.3].map((w, i) => <View key={i} style={{ width: s * w, height: s * 0.1, borderRadius: s, backgroundColor: cut, opacity: 1 - i * 0.22 }} />)}
    </View>
  );
}
