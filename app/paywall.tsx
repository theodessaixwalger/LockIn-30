import { Paywall } from '@/features/premium/paywall';

/** Sans droit Premium actif (après l'onboarding, à l'expiration), le seul écran ouvert : voir app/_layout.tsx. */
export default function PaywallScreen() {
  return <Paywall />;
}
