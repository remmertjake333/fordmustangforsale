import Header from '@/components/Header';

export default function Services() {
  return (
    <>
      <Header />
      <main className="container">
        <div className="pagehead">
          <h1>BUYER <span className="lime">SERVICES</span></h1>
          <p>Optional help you can request from a listing. These are coordination requests, not a guarantee of the car.</p>
        </div>
        <div className="cards">
          <div className="panel contentpanel"><h2>INSPECTIONS</h2><p>Ask for help arranging an independent inspection before you buy.</p></div>
          <div className="panel contentpanel"><h2>TRANSPORTATION</h2><p>Ask for help arranging transportation after you and the seller agree.</p></div>
          <div className="panel contentpanel"><h2>A SECOND LOOK</h2><p>If you want another person to look at a listing with you, send a note from the contact page and include the listing link.</p></div>
        </div>
      </main>
    </>
  );
}
