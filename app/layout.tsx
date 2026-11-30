import type { Metadata } from 'next';
import './globals.css';
import Footer from '@/components/Footer';
import { SITE_NAME, siteUrl } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `Ford Mustang For Sale | ${SITE_NAME}`, template: `%s | ${SITE_NAME}` },
  description: 'A Mustang marketplace with email-confirmed sellers, public listing history, and a report queue. Shop and sell Mustangs from 1964½ to today.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Ford Mustang For Sale',
    description: 'Buy and sell Mustangs with a seller profile and a way to report a listing.',
    type: 'website',
    siteName: SITE_NAME,
    images: [{ url: '/images/og-mustang.webp', width: 1200, height: 630, alt: 'A white Mustang coupe in profile' }],
  },
  twitter: { card: 'summary_large_image', images: ['/images/og-mustang.webp'] },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}<Footer /></body></html>;
}
