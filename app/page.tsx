import Header from '@/components/Header';
import FeaturedExcursions from '@/components/FeaturedExcursions';
import RecentlySold from '@/components/RecentlySold';

export const revalidate = 60;

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <section className="hero">
          <div className="container">
            <div className="eyebrow">The marketplace built exclusively for</div>
            <h1>FORD<br /><span className="lime">EXCURSIONS</span></h1>
            <p>Whether you&apos;re looking for a clean 7.3 diesel, a family-ready Limited, an Eddie Bauer, or a heavily modified 4x4 — you&apos;ll find it here.</p>
            <div className="actions">
              <a className="btn primary" href="/browse">FIND AN EXCURSION</a>
              <a className="btn" href="/sell">SELL YOUR EXCURSION</a>
            </div>
          </div>
        </section>
        <div className="container">
          <div className="searchbox">
            <h2 style={{ textAlign: 'center' }}>FIND YOUR <span className="lime">EXCURSION</span></h2>
            <div className="searchgrid">
              {['Year', 'Price', 'Mileage', 'Engine', 'Drive', 'Trim'].map((label) => (
                <select className="field" key={label} defaultValue=""><option value="">{label}</option></select>
              ))}
              <button className="btn primary">SEARCH</button>
            </div>
            <div className="quick">
              {['7.3 DIESEL', '6.0 DIESEL', 'V10', '4X4', 'EDDIE BAUER', 'LIMITED', 'BROWSE BY STATE'].map((label) => (
                <button className="chip" key={label}>{label}</button>
              ))}
            </div>
          </div>
          <section className="section">
            <h2>FEATURED <span className="lime">EXCURSIONS</span></h2>
            <FeaturedExcursions />
          </section>
          <RecentlySold />
          <section className="section">
            <div className="features">
              {[
                ['EXCLUSIVE MARKETPLACE', '100% dedicated to Ford Excursions.'],
                ['SERIOUS BUYERS', 'Reach buyers actively looking for Excursions.'],
                ['UNLIMITED PHOTOS', 'Show your Excursion with unlimited photos.'],
                ['AFFORDABLE PRICING', 'Just $29/month.'],
                ['EXPERT SUPPORT', 'Help buying or selling with confidence.'],
                ['ADDITIONAL SERVICES', 'Inspection and transportation coordination.'],
              ].map(([title, copy]) => (
                <div className="feature" key={title}><strong>{title}</strong><span>{copy}</span></div>
              ))}
            </div>
          </section>
          <section className="section panel" style={{ padding: '30px' }}>
            <h2>SELL YOUR <span className="lime">EXCURSION</span></h2>
            <p>Your Excursion deserves more than a generic classified ad.</p>
            <div className="price">$29 <small>/MONTH</small></div>
            <ul>
              <li>Unlimited photos</li>
              <li>Detailed vehicle description</li>
              <li>Reach serious Excursion buyers</li>
              <li>Cancel anytime</li>
            </ul>
            <a className="btn primary" href="/sell">LIST MY EXCURSION</a>
          </section>
        </div>
      </main>
      <footer className="footer"><div className="container">© 2026 FordExcursionForSale.com</div></footer>
    </>
  );
}
