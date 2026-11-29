import Header from '@/components/Header';
import { SITE_NAME, TRADEMARK_DISCLAIMER } from '@/lib/site';

export default function Terms() {
  return (
    <>
      <Header />
      <main className="container legal">
        <div className="pagehead">
          <h1>TERMS OF <span className="lime">SERVICE</span></h1>
          <p>Last updated November 29, 2026.</p>
        </div>
        <section className="panel contentpanel">
          <h2>Marketplace use</h2>
          <p>{SITE_NAME} provides an online marketplace connecting buyers and sellers of Ford Mustang vehicles. We do not own, sell, inspect, finance, title, or guarantee vehicles unless a separate service agreement expressly says otherwise.</p>
          <h2>Accounts</h2>
          <p>A confirmed email address is required before a seller can create a listing. You are responsible for the activity on your account. We may suspend an account that is used to spam, mislead, or evade a review.</p>
          <h2>Listings and sellers</h2>
          <p>Sellers are responsible for the accuracy, legality, ownership, condition, pricing, photographs, and representations in their listings. We may review, edit, pause, reject, or remove listings that violate these terms or appear misleading, fraudulent, unsafe, or unlawful. Buyers can report a listing. Reports are reviewed by an admin.</p>
          <h2>Badges</h2>
          <p>A verified badge and a phone-verified badge are optional marks an admin can turn on. They are not a warranty of a vehicle, a title, or a seller&apos;s identity beyond the review the admin performed.</p>
          <h2>Subscriptions</h2>
          <p>Sellers may publish a listing for the advertised monthly subscription price. The charged amount is the Stripe price configured for this site. Subscriptions renew according to the checkout terms until canceled. Cancellation stops future renewal but does not automatically reverse a completed billing period unless the refund policy says otherwise.</p>
          <h2>Transactions</h2>
          <p>Buyers and sellers are responsible for negotiating and completing vehicle transactions. Use reasonable diligence, including title verification, an independent inspection, and secure payment and delivery procedures.</p>
          <h2>Disclaimer</h2>
          <p>Vehicle listings are user-submitted information. We make no warranty regarding any vehicle&apos;s condition, mileage, title, history, authenticity, availability, or seller representations. {TRADEMARK_DISCLAIMER}</p>
          <h2>Contact</h2>
          <p>Questions about these terms should be sent through the contact form.</p>
        </section>
      </main>
    </>
  );
}
