import Link from 'next/link';
import Header from '@/components/Header';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import AdminListingControls from '@/components/AdminListingControls';
import ServiceRequestInbox, { type InboxRequest } from '@/components/ServiceRequestInbox';
import { listingTitle } from '@/lib/listing-display';
import { ReportStatusButton, SellerFlagButtons } from '@/components/AdminQueueControls';
import type { ServiceDetails } from '@/lib/service-requests';

type RequestRow = {
  id: string;
  type: 'transport' | 'inspection';
  listing_id: string;
  name: string;
  email: string;
  phone: string;
  details: ServiceDetails | null;
  status: 'new' | 'handled';
  created_at: string;
  listings: { year: number; year_half?: boolean | null; trim: string; body_style?: string | null; city: string; state: string } | { year: number; year_half?: boolean | null; trim: string; body_style?: string | null; city: string; state: string }[] | null;
};

function filterHref(type: string, status: string) {
  const params = new URLSearchParams();
  if (type) params.set('type', type);
  if (status) params.set('status', status);
  const query = params.toString();
  return `/admin${query ? `?${query}` : ''}#requests`;
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ type?: string; status?: string }> }) {
  const filters = await searchParams;
  const type = filters.type === 'transport' || filters.type === 'inspection' ? filters.type : '';
  const status = filters.status === 'new' || filters.status === 'handled' ? filters.status : '';
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.app_metadata?.role !== 'admin') {
    return <><Header /><main className="container"><div className="pagehead"><h1>ADMIN <span className="lime">ACCESS</span></h1><p>You do not have permission to view the marketplace administration area.</p><Link className="btn" href="/">BACK HOME</Link></div></main></>;
  }

  let requestQuery = supabase.from('service_requests').select('id,type,listing_id,name,email,phone,details,status,created_at,listings(year,year_half,trim,body_style,city,state)').order('created_at', { ascending: false }).limit(200);
  if (type) requestQuery = requestQuery.eq('type', type);
  if (status) requestQuery = requestQuery.eq('status', status);

  const [{ data: listings }, { data: sellers }, { data: subscriptions }, { data: payments }, requestResult, newCountResult, reportResult] = await Promise.all([
    supabase.from('listings').select('id,year,year_half,trim,body_style,engine,mileage,asking_price,sold_price,city,state,status,is_featured,created_at,seller_id').order('created_at', { ascending: false }),
    supabase.from('profiles').select('id,display_name,city,state,seller_type,created_at,verified,phone_verified').order('created_at', { ascending: false }),
    supabase.from('subscriptions').select('id,status,price_cents,current_period_end,cancel_at_period_end,listing_id,seller_id').order('created_at', { ascending: false }),
    supabase.from('listing_payments').select('id,amount_cents,status,created_at,listing_id,seller_id').order('created_at', { ascending: false }).limit(25),
    requestQuery,
    supabase.from('service_requests').select('id', { count: 'exact', head: true }).eq('status', 'new'),
    supabase.from('listing_reports').select('id,listing_id,reason,details,status,created_at,listings(year,year_half,trim,body_style)').order('created_at', { ascending: false }).limit(100),
  ]);
  const active = (listings || []).filter((item) => item.status === 'active').length;
  const pending = (listings || []).filter((item) => item.status === 'pending_payment').length;
  const featured = (listings || []).filter((item) => item.is_featured).length;
  const recurring = (subscriptions || []).filter((item) => ['active', 'trialing'].includes(item.status)).length;
  const newCount = newCountResult.count ?? 0;
  const requests: InboxRequest[] = ((requestResult.data || []) as RequestRow[]).map((row) => {
    const listing = Array.isArray(row.listings) ? row.listings[0] : row.listings;
    return {
      id: row.id,
      type: row.type,
      listing_id: row.listing_id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      details: row.details,
      status: row.status,
      created_at: row.created_at,
      listingLabel: listing ? listingTitle(listing) : 'Listing',
    };
  });

  return (
    <>
      <Header />
      <main className="container">
        <div className="pagehead">
          <h1>MARKETPLACE <span className="lime">ADMIN</span></h1>
          <p>Review reported listings, turn seller badges on or off, and watch marketplace activity.</p>
        </div>
        <div className="dashboard">
          {[['ACTIVE LISTINGS', active], ['PENDING PAYMENT', pending], ['FEATURED', featured], ['NEW REQUESTS', newCount], ['ACTIVE PLANS', recurring]].map(([label, value]) => (
            <div className="stat" key={String(label)}><div className="price">{value}</div><strong>{label}</strong></div>
          ))}
        </div>
        <section className="section" id="requests">
          <div className="panel" style={{ padding: 24 }}>
            <div className="sectionhead">
              <h2>SERVICE <span className="lime">REQUESTS</span> {newCount > 0 && <span className="request-badge"><span>{newCount}</span> NEW</span>}</h2>
            </div>
            {requestResult.error ? (
              <p>Requests could not be loaded. Apply <code>supabase/service-requests.sql</code> in the Supabase SQL editor, then refresh.</p>
            ) : (
              <>
                <div className="filter-row">
                  <a className={!type && !status ? 'active' : ''} href={filterHref('', '')}>ALL</a>
                  <a className={type === 'transport' ? 'active' : ''} href={filterHref('transport', status)}>TRANSPORT</a>
                  <a className={type === 'inspection' ? 'active' : ''} href={filterHref('inspection', status)}>INSPECTION</a>
                  <a className={status === 'new' ? 'active' : ''} href={filterHref(type, 'new')}>NEW</a>
                  <a className={status === 'handled' ? 'active' : ''} href={filterHref(type, 'handled')}>HANDLED</a>
                </div>
                <ServiceRequestInbox requests={requests} />
              </>
            )}
          </div>
        </section>
        <section className="section" id="reports">
          <div className="panel" style={{ padding: 24 }}>
            <div className="sectionhead"><h2>LISTING <span className="lime">REPORTS</span></h2></div>
            <p className="muted">Open reports stay here until you mark them reviewed or dismissed. Sellers cannot see this queue.</p>
            {reportResult.error ? (
              <p>Reports could not be loaded. Run the Mustang schema migration, then refresh.</p>
            ) : (
              (reportResult.data || []).map((report) => {
                const reported = Array.isArray(report.listings) ? report.listings[0] : report.listings;
                return (
                  <div className="row admin-row" key={report.id}>
                    <div>
                      <strong>{reported ? listingTitle(reported) : 'Listing'}</strong>
                      <small>{report.reason} · {new Date(report.created_at).toLocaleString()}{report.details ? ` · ${report.details}` : ''}</small>
                    </div>
                    <Link className="btn secondary" href={`/listing/${report.listing_id}`}>VIEW</Link>
                    <ReportStatusButton id={report.id} status={report.status} />
                  </div>
                );
              })
            )}
            {!reportResult.error && !(reportResult.data || []).length && <p>No reports yet.</p>}
          </div>
        </section>
        <section className="section">
          <div className="panel" style={{ padding: 24 }}>
            <div className="sectionhead"><h2>LISTING <span className="lime">MODERATION</span></h2></div>
            {(listings || []).map((listing) => (
              <div className="row admin-row" key={listing.id}>
                <div>
                  <strong>{listingTitle(listing)}</strong>
                  <small>{listing.city}, {listing.state} · {Number(listing.mileage).toLocaleString()} mi · ${Number(listing.asking_price).toLocaleString()} · Seller {listing.seller_id.slice(0, 8)}</small>
                </div>
                <span className="status">{listing.status.toUpperCase()}</span>
                <Link className="btn secondary" href={`/listing/${listing.id}`}>VIEW</Link>
                <AdminListingControls listingId={listing.id} status={listing.status} featured={listing.is_featured} label={listingTitle(listing)} soldPrice={listing.sold_price} />
              </div>
            ))}
            {!(listings || []).length && <p>No listings yet.</p>}
          </div>
        </section>
        <section className="section">
          <div className="panel" style={{ padding: 24 }}>
            <div className="sectionhead"><h2>SELLERS <span className="lime">& PAYMENTS</span></h2></div>
            <p className="muted">{(sellers || []).length} seller profiles · {(payments || []).length} recent payment records · {(subscriptions || []).length} subscriptions. Verified and phone-verified are admin-only flags. Sellers cannot set them.</p>
            <div>
              {(sellers || []).map((seller) => (
                <div className="row admin-row" key={seller.id}>
                  <div>
                    <strong>{seller.display_name || 'Unnamed seller'}</strong>
                    <small>{[seller.city, seller.state].filter(Boolean).join(', ') || 'No location'} · {seller.seller_type} · joined {new Date(seller.created_at).toLocaleDateString()}</small>
                  </div>
                  <Link className="btn secondary" href={`/seller/${seller.id}`}>PROFILE</Link>
                  <SellerFlagButtons id={seller.id} verified={Boolean(seller.verified)} phoneVerified={Boolean(seller.phone_verified)} />
                </div>
              ))}
            </div>
            <div className="table">
              {(payments || []).slice(0, 10).map((payment) => (
                <div className="row" key={payment.id}>
                  <div><strong>{payment.status.toUpperCase()}</strong><small>{new Date(payment.created_at).toLocaleString()}</small></div>
                  <span>${(payment.amount_cents / 100).toFixed(2)}</span>
                  <span className="muted">{payment.listing_id.slice(0, 8)}</span>
                  <span className="muted">{payment.seller_id.slice(0, 8)}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
