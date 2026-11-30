import GuidePromo from '@/components/GuidePromo';
import Header from '@/components/Header';
import FeaturedListings from '@/components/FeaturedListings';
import RecentlySold from '@/components/RecentlySold';
import SearchForm from '@/components/SearchForm';
import { listingPriceLabel } from '@/lib/pricing';

export const revalidate = 60;

export default function Home() {
  const price = listingPriceLabel();
  return (
    <>
      <Header />
      <main>
        <section className="hero">
          <div className="container">
            <div className="eyebrow">Mustangs, with a name attached</div>
            <h1>FORD<br /><span className="lime">MUSTANG</span><br />FOR SALE</h1>
            <p>A focused marketplace for Mustang shoppers and sellers. Accounts are email-confirmed, listings stay on a seller profile, and a report goes to a real review queue.</p>
            <div className="actions">
              <a className="btn primary" href="/browse">FIND A MUSTANG</a>
              <a className="btn" href="/sell">SELL YOUR MUSTANG</a>
            </div>
          </div>
        </section>
        <div className="container">
          <SearchForm params={{}} />
          <section className="section road-photos" aria-label="Mustang photos">
            <h2>ON THE <span className="lime">ROAD</span></h2>
            <div className="cards">
              <img src="/images/modern-gt500.webp" alt="White Mustang coupe in profile" />
              <img src="/images/classic-convertible.webp" alt="Red 1960s Mustang convertible" />
              <img src="/images/modern-white-coupe.webp" alt="White Mustang coupe in a parking structure" />
            </div>
          </section>
          <section className="section">
            <h2>FEATURED <span className="lime">MUSTANGS</span></h2>
            <FeaturedListings />
          </section>
          <RecentlySold />
          <GuidePromo />
          <section className="section">
            <div className="features">
              {[
                ['ONE KIND OF CAR', 'Search by generation, trim, body style, and transmission.'],
                ['NAMED SELLERS', 'Every listing belongs to an email-confirmed member.'],
                ['SELLER HISTORY', 'See when someone joined and what else they have listed.'],
                ['REPORT A LISTING', 'Reports land in an admin queue instead of a comment thread.'],
                [`${price} A MONTH`, 'One subscription per listing. Cancel anytime.'],
                ['OPTIONAL HELP', 'Ask about an inspection or a transport quote from the listing.'],
              ].map(([title, copy]) => (
                <div className="feature" key={title}><strong>{title}</strong><span>{copy}</span></div>
              ))}
            </div>
          </section>
          <section className="section panel" style={{ padding: '30px' }}>
            <h2>SELL YOUR <span className="lime">MUSTANG</span></h2>
            <p>Post it where the people looking already want a Mustang, and where a buyer can see who you are.</p>
            <div className="price">{price} <small>/MONTH</small></div>
            <ul>
              <li>Unlimited photos</li>
              <li>Generation, trim, body, engine, and title status</li>
              <li>Your profile shows member since and listing history</li>
              <li>Cancel anytime</li>
            </ul>
            <a className="btn primary" href="/sell">LIST MY MUSTANG</a>
          </section>
        </div>
      </main>
    </>
  );
}
