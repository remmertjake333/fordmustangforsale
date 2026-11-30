import Link from 'next/link';
import { SITE_NAME, TRADEMARK_DISCLAIMER } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footergrid">
        <div>
          <Link className="brand-logo footer-logo" href="/" aria-label={SITE_NAME}>
            <img src="/images/wordmark.svg" alt="" width={420} height={78} />
          </Link>
          <p>A Mustang marketplace with seller accounts, listing history, and a way to report a post.</p>
        </div>
        <div className="footlinks">
          <Link href="/browse">Find Mustangs</Link>
          <Link href="/sell">Sell your Mustang</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/guide">Buyer&apos;s Guide</Link>
          <Link href="/terms">Terms of Service</Link>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/refund">Refund & Cancellation</Link>
        </div>
      </div>
      <div className="container disclaimer">
        <p>{TRADEMARK_DISCLAIMER}</p>
        <p>© {new Date().getFullYear()} {SITE_NAME}</p>
      </div>
    </footer>
  );
}
