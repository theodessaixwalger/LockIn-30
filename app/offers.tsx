import { useRouter } from 'expo-router';
import { Paywall } from '@/features/premium/paywall';

/** Les offres, ouvertes par un abonné (rappel de fin d'essai) ; se ferment après un achat. */
export default function Offers() {
  const router = useRouter();
  return <Paywall onClose={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
}
