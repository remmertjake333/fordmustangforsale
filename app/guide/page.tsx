import type { Metadata } from 'next';
import Header from '@/components/Header';
import { GUIDE_CONTENTS, GUIDE_PRICE, GUIDE_TITLE, GUIDE_URL } from '@/lib/guide';

export const metadata: Metadata = {
  title: GUIDE_TITLE,
  description: 'A 51-page PDF for Mustang shoppers. Generations from 1964½ through the S650, classic authentication, modern checks, scams, and a 174-point inspection checklist. $24.99 on Gumroad.',
  alternates: { canonical: '/guide' },
};

export default function GuidePage() {
  return (
    <>
      <Header />
      <main className="container legal">
        <div className="pagehead">
          <p className="eyebrow">51-page PDF · 2026 edition</p>
          <h1>THE ULTIMATE FORD MUSTANG <span className="lime">BUYER&apos;S GUIDE</span></h1>
          <p>A paid guide for people who are about to buy a Mustang, from the 1964½ cars through the current S650. It is a PDF, not a listing on this marketplace.</p>
        </div>
        <section className="panel contentpanel">
          <h2>What&apos;s inside</h2>
          <ul>
            {GUIDE_CONTENTS.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <div className="guide-buy">
            <div className="price">{GUIDE_PRICE}</div>
            <a className="btn primary" href={GUIDE_URL} target="_blank" rel="noopener noreferrer">Buy the guide, {GUIDE_PRICE}</a>
          </div>
          <p className="muted">Sold and delivered through Gumroad by Success Motors. Checkout and the PDF download happen on Gumroad, not on this site.</p>
        </section>
      </main>
    </>
  );
}
