import Link from 'next/link';
import { GUIDE_PRICE } from '@/lib/guide';

export default function GuidePromo() {
  return (
    <aside className="panel guide-promo">
      <p className="eyebrow">2026 edition · 51-page PDF</p>
      <h2>THE ULTIMATE FORD MUSTANG <span className="lime">BUYER&apos;S GUIDE</span></h2>
      <p>Generations from 1964½ through the S650, classic authentication, modern checks, scams, and a printable inspection list. {GUIDE_PRICE}.</p>
      <Link className="btn primary" href="/guide">See the buyer&apos;s guide</Link>
    </aside>
  );
}
