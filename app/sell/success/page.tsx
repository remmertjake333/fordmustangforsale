import type { Metadata } from 'next';
import SellSuccess from '@/components/SellSuccess';

export const metadata: Metadata = {
  title: 'Payment received',
  robots: { index: false, follow: false },
};

export default function SellSuccessPage() {
  return <SellSuccess />;
}
