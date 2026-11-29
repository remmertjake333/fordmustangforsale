import Header from '@/components/Header';
import ContactForm from '@/components/ContactForm';

export default function Contact() {
  return (
    <>
      <Header />
      <main className="container legal">
        <div className="pagehead">
          <h1>CONTACT <span className="lime">US</span></h1>
          <p>Questions about a listing, an account, or billing. For a specific car, include the listing link.</p>
        </div>
        <section className="panel contentpanel">
          <ContactForm />
          <p className="muted">Messages are rate limited. Do not send passwords or full card numbers.</p>
        </section>
      </main>
    </>
  );
}
