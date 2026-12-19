import { Redirect } from 'expo-router';
import { useStore } from '@/lib/store';

export default function Index() {
  const { ready, signedIn } = useStore();
  if (!ready) return null;
  return <Redirect href={signedIn ? '/today' : '/sign-in'} />;
}
