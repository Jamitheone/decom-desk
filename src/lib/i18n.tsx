// EN/ES without a dependency (LANG_SWITCH.md "Apps"): one table, device language by default, choice saved.
// Covers the screens live mode shows. Mock-only screens (Jobs, Unlimited sheet, demo sign in) are still English.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from './ui';

export type Lang = 'en' | 'es';
const es = {
  headline: 'Siempre al día. Nunca desactualizado.',
  signInIntro: 'Escribe el código de tu mensaje de texto. Solo lo haces una vez.',
  inviteCode: 'Código de invitación', signIn: 'Entrar', checking: 'Verificando...',
  codeBad: 'Ese código no funcionó. Revisa el mensaje de texto e inténtalo de nuevo.',
  offline: 'Sin conexión. Revisa tu internet e inténtalo de nuevo.',
  openPipeline: 'Oportunidades abiertas', inPlay: '{n} en juego', newest: 'Más recientes', open: 'Abrir',
  signOut: 'Cerrar sesión', loading: 'Cargando...', loadFail: 'No se pudo cargar. Revisa tu conexión.',
  retry: 'Reintentar', refresh: 'Actualizar', noOpen: 'Aún no hay prospectos abiertos.',
  searchLabel: 'Buscar', searchPh: 'Buscar empresa o contacto', noMatch: 'No hay resultados.',
  noProspects: 'Aún no hay prospectos. Los nuevos aparecerán aquí.', count: '{n} prospectos',
  touched: 'contactado hace {n} d', touchedToday: 'contactado hoy', notTouched: 'sin contactar',
  call: 'Llamar', text: 'Mensaje', email: 'Correo', tabToday: 'Hoy', tabProspects: 'Prospectos', back: 'Atrás',
  all: 'Todos', new: 'Nuevo', contacted: 'Contactado', walkthrough: 'Visita', quoted: 'Cotizado', won: 'Ganado', lost: 'Perdido',
  moveTo: 'Mover a etapa', moveAsk: '¿Mover {c} a {s}?', moveYes: 'Sí, mover a {s}', cancel: 'Cancelar', saving: 'Guardando...',
  notes: 'Notas', addLabel: 'Agregar una nota', notePh: 'Escribe o dicta una nota', addNote: 'Agregar nota', noNotes: 'Aún no hay notas.',
  language: 'Idioma', signInHelp: '¿No tienes código? Responde al mensaje de texto que recibiste.', valueLabel: 'en juego',
  e400: 'No se pudo guardar. Revísalo e inténtalo de nuevo.', e401: 'Se cerró tu sesión. Entra de nuevo.',
  e403: 'Guardar aún no está activado para tu cuenta.', e404: 'Ese prospecto ya no está abierto.',
  e502: 'No se pudo conectar con el CRM. No se guardó nada, inténtalo de nuevo.', e0: 'No se pudo guardar. No se cambió nada, inténtalo de nuevo.',
};
const en: Record<keyof typeof es, string> = {
  headline: 'Always updated. Never stale.',
  signInIntro: 'Type the code from your text message. You only do this once.',
  inviteCode: 'Invite code', signIn: 'Sign in', checking: 'Checking...',
  codeBad: 'That code did not work. Check the text message and try again.',
  offline: 'No connection. Check your internet and try again.',
  openPipeline: 'Open pipeline', inPlay: '{n} in play', newest: 'Newest', open: 'Open',
  signOut: 'Sign out', loading: 'Loading...', loadFail: 'Could not load. Check your connection.',
  retry: 'Try again', refresh: 'Refresh', noOpen: 'No open prospects yet.',
  searchLabel: 'Search', searchPh: 'Search company or contact', noMatch: 'Nothing matches.',
  noProspects: 'No prospects yet. New ones show up here.', count: '{n} prospects',
  touched: 'touched {n}d ago', touchedToday: 'touched today', notTouched: 'not touched yet',
  call: 'Call', text: 'Text', email: 'Email', tabToday: 'Today', tabProspects: 'Prospects', back: 'Back',
  all: 'All', new: 'New', contacted: 'Contacted', walkthrough: 'Walkthrough', quoted: 'Quoted', won: 'Won', lost: 'Lost',
  moveTo: 'Move to stage', moveAsk: 'Move {c} to {s}?', moveYes: 'Yes, move to {s}', cancel: 'Cancel', saving: 'Saving...',
  notes: 'Notes', addLabel: 'Add a note', notePh: 'Type or dictate a note', addNote: 'Add note', noNotes: 'No notes yet.',
  language: 'Language', signInHelp: 'No code? Reply to the text message you got.', valueLabel: 'in play',
  e400: 'That could not be saved. Check it and try again.', e401: 'You were signed out. Sign in again.',
  e403: 'Saving is not turned on for your account yet.', e404: 'That prospect is no longer open.',
  e502: 'Could not reach the CRM. Nothing was saved, try again.', e0: 'Could not save. Nothing was changed, try again.',
};
export type Key = keyof typeof es;
const TABLE = { en, es };
const KEY = 'decomdesk.lang';
const device = (): Lang => (String(Intl.DateTimeFormat().resolvedOptions().locale).toLowerCase().startsWith('es') ? 'es' : 'en');

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: 'en', setLang: () => {} });
export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>(device);
  useEffect(() => { AsyncStorage.getItem(KEY).then((v) => (v === 'es' || v === 'en') && set(v)).catch(() => {}); }, []);
  useEffect(() => { if (typeof document !== 'undefined') document.documentElement.lang = lang; }, [lang]);
  const setLang = (l: Lang) => { set(l); AsyncStorage.setItem(KEY, l).catch(() => {}); };
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
export function useT() {
  const { lang } = useLang();
  return (k: Key, v: Record<string, string | number> = {}) => TABLE[lang][k].replace(/\{(\w+)\}/g, (_, n) => String(v[n] ?? ''));
}

// Two real buttons, 48 high. Sits in the header and on sign in.
export function LangToggle({ onDark }: { onDark?: boolean }) {
  const th = useTheme();
  const { lang, setLang } = useLang();
  const t = useT();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={t('language')} style={{ flexDirection: 'row', marginRight: 8 }}>
      {(['en', 'es'] as const).map((l) => (
        <Pressable key={l} accessibilityRole="button" accessibilityLabel={l === 'en' ? 'English' : 'Español'} accessibilityState={{ selected: lang === l }} onPress={() => setLang(l)}
          style={{ minHeight: 48, minWidth: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: lang === l ? (onDark ? th.chrome : th.chipOn) : 'transparent' }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: lang === l ? (onDark ? th.navy : th.chipOnText) : (onDark ? th.onNavySub : th.text) }}>{l.toUpperCase()}</Text>
        </Pressable>
      ))}
    </View>
  );
}
