import type { Metadata } from 'next';
import './globals.css';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://fordexcursionforsale.com'),
  title: { default: 'Ford Excursion For Sale | FordExcursionForSale.com', template: '%s | FordExcursionForSale.com' },
  description: 'The marketplace built exclusively for Ford Excursions. Buy and sell Ford Excursions nationwide.',
  alternates: { canonical: '/' },
  openGraph: { title: 'Ford Excursion For Sale', description: 'Buy and sell Ford Excursions nationwide.', type: 'website', siteName: 'FordExcursionForSale.com' },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}<Footer /></body></html>;
}
