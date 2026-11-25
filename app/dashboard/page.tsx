import Link from 'next/link';
import Header from '@/components/Header';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import ListingStatusButton from '@/components/ListingStatusButton';
import ManageSubscriptionButton from '@/components/ManageSubscriptionButton';
import { listingTitle } from '@/lib/listing-display';

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ confirmed?: string }> }) {
  const confirmed = (await searchParams).confirmed === '1';
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return <><Header/><main className="container"><div className="pagehead"><h1>SELLER <span className="lime">DASHBOARD</span></h1><p>Please sign in to manage your listings.</p><Link className="btn" href="/login">SIGN IN</Link></div></main></>;

  const [{data:listings}, {data:inquiries}, {data:subscriptions}] = await Promise.all([
    supabase.from('listings').select('id,year,trim,engine,drivetrain,mileage,asking_price,city,state,status,is_featured,created_at').eq('seller_id', user.id).order('created_at',{ascending:false}),
    supabase.from('inquiries').select('id,listing_id,name,email,message,status,created_at').eq('seller_id', user.id).order('created_at',{ascending:false}),
    supabase.from('subscriptions').select('listing_id,status,current_period_end,cancel_at_period_end').eq('seller_id', user.id).order('created_at',{ascending:false})
  ]);
  const active = (listings||[]).filter(l=>l.status==='active').length;
  const unread = (inquiries||[]).filter(i=>i.status==='new').length;
  const recurring = (subscriptions||[]).filter(s=>['active','trialing'].includes(s.status)).length;
  return <><Header/><main className="container">
    <div className="pagehead"><h1>SELLER <span className="lime">DASHBOARD</span></h1><p>Manage your Excursions, inquiries, and subscriptions.</p></div>
    {confirmed && <div className="success" style={{ marginBottom: 18 }}>Your email is confirmed and you are signed in. You can list your Excursion whenever you are ready.</div>}
    <div className="dashboard">
      {[['ACTIVE LISTINGS',String(active)],['TOTAL LISTINGS',String((listings||[]).length)],['NEW INQUIRIES',String(unread)],['ACTIVE PLANS',String(recurring)]].map(([a,b])=><div className="stat" key={a}><div className="price">{b}</div><strong>{a}</strong></div>)}
    </div>
    <section className="section"><div className="panel" style={{padding:24}}><div className="sectionhead"><h2>YOUR <span className="lime">LISTINGS</span></h2><Link className="btn" href="/sell">+ LIST AN EXCURSION</Link></div>
      {(listings||[]).length===0 ? <p>No listings yet. Start by creating your first Excursion listing.</p> : <div>{(listings||[]).map(l=><div className="row" key={l.id}><div><strong>{listingTitle(l)}</strong><small>{l.city}, {l.state} · {Number(l.mileage).toLocaleString()} miles · ${Number(l.asking_price).toLocaleString()}</small></div><span className="status">{l.status.toUpperCase()}</span><Link className="btn secondary" href={`/listing/${l.id}`}>VIEW</Link><Link className="btn secondary" href={`/listing/${l.id}/edit`}>EDIT</Link><ListingStatusButton listingId={l.id} status={l.status as 'active'|'paused'|'sold'} label={listingTitle(l)} /><ManageSubscriptionButton listingId={l.id} /></div>)}</div>}
    </div></section>
    
    <section className="section"><div className="panel" style={{padding:24}}><div className="sectionhead"><h2>RECENT <span className="lime">INQUIRIES</span></h2></div>
      {(inquiries||[]).length===0 ? <p>No buyer inquiries yet.</p> : <div>{(inquiries||[]).slice(0,8).map(i=><div className="inquiry" key={i.id}><div><strong>{i.name}</strong><small>{i.email} · {new Date(i.created_at).toLocaleDateString()}</small></div><span className="status">{i.status.toUpperCase()}</span><p>{i.message}</p><div><a className="btn secondary" href={`mailto:${i.email}?subject=Your Ford Excursion inquiry`}>REPLY BY EMAIL</a></div></div>)}</div>}
    </div></section>
  </main></>;
}
