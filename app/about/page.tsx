import Header from '@/components/Header';
import { SITE_NAME } from '@/lib/site';

export default function About() {
  return (
    <>
      <Header />
      <main className="container legal">
        <div className="pagehead">
          <h1>ABOUT <span className="lime">THIS MARKET</span></h1>
          <p>A place for Mustang shoppers and sellers that keeps a record.</p>
        </div>
        <section className="panel contentpanel">
          <h2>Why a dedicated marketplace</h2>
          <p>{SITE_NAME} is only for Mustangs, from the 1964½ cars through the current generation. A general classifieds site, and a Facebook group, mix every kind of post together. Here the search is generation, trim, body style, and transmission.</p>
          <h2>Accountability</h2>
          <p>A seller confirms an email address before a listing can be created. The public profile shows when they joined and which cars they have listed or sold. An admin can mark an account verified, and can optionally mark a phone number as verified. Sellers cannot turn those badges on themselves.</p>
          <p>If a listing looks wrong, use Report listing. The report goes to the admin queue. It is not posted as a public comment.</p>
          <h2>What we are not</h2>
          <p>This site is an independent marketplace. It is not affiliated with or endorsed by Ford Motor Company. Ford and Mustang are trademarks of Ford Motor Company.</p>
        </section>
      </main>
    </>
  );
}
