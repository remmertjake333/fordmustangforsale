import Header from '@/components/Header';
import InquiryForm from '@/components/InquiryForm';
import FavoriteButton from '@/components/FavoriteButton';
import { createSupabaseServerClient } from '@/lib/supabase-server';

export default async function Listing({params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  const supabase=await createSupabaseServerClient();
  const {data:l,error}=await supabase.from('listings').select('*, listing_photos(id,storage_path,sort_order)').eq('id',id).eq('status','active').maybeSingle();
  if(error || !l) return <><Header/><main className="container"><div className="pagehead"><h1>LISTING <span className="lime">NOT FOUND</span></h1><p>This Excursion may have been sold, paused, or removed.</p><a className="btn primary" href="/browse">BACK TO EXCURSIONS</a></div></main></>;
  const photos=(l.listing_photos||[]).sort((a:any,b:any)=>a.sort_order-b.sort_order); const urls=photos.map((p:any)=>`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/listing-photos/${p.storage_path}`); const hero=urls[0]||'/excursion-placeholder.svg';
  const {data:seller}=await supabase.from('public_seller_profiles').select('display_name,city,state,seller_type,avatar_url,created_at').eq('id',l.seller_id).maybeSingle();
  return <><Header/><main className="container"><div className="pagehead listingtop"><a href="/browse">← Back to Search Results</a><div><FavoriteButton listingId={l.id}/><span className="muted"> · Share · Report Listing</span></div></div>
    <div className="listing-layout"><section><div className="gallery"><img src={hero} alt={`${l.year} Ford Excursion ${l.trim}`}/></div>{urls.length>1&&<div className="thumbs">{urls.slice(0,8).map((u:string,i:number)=><img key={u} src={u} alt={`Excursion photo ${i+1}`}/>)}</div>}
      <div className="panel listing-summary"><h1>{l.year} FORD EXCURSION {String(l.trim).toUpperCase()} {l.drivetrain==='4WD'?'4X4':''}</h1><h2>{l.engine}</h2><div className="statgrid"><div className="stat">{Number(l.mileage).toLocaleString()} mi</div><div className="stat">{l.engine}</div><div className="stat">{l.transmission}</div><div className="stat">{l.drivetrain}</div></div></div>
      <div className="panel contentpanel"><h2>DESCRIPTION</h2><p>{l.description||'The seller has not added a description yet.'}</p>{l.equipment&&<><h3>EQUIPMENT</h3><p>{l.equipment}</p></>}{l.modifications&&<><h3>MODIFICATIONS</h3><p>{l.modifications}</p></>}{l.history&&<><h3>HISTORY</h3><p>{l.history}</p></>}</div>
    </section><aside className="panel sidebar"><div className="price">{Number(l.asking_price).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})}</div><p>📍 {l.city}, {l.state} {l.zip||''}</p><InquiryForm listingId={l.id} sellerId={l.seller_id}/><a className="btn" style={{width:'100%',marginTop:10,display:'block',textAlign:'center'}} href="/services">REQUEST INSPECTION</a><a className="btn" style={{width:'100%',marginTop:10,display:'block',textAlign:'center'}} href="/services">ARRANGE TRANSPORTATION</a><hr style={{borderColor:'#333',margin:'24px 0'}}/><h2>SELLER INFORMATION</h2><p><strong>{seller?.display_name||'Excursion Seller'}</strong></p><p className="muted">{seller?.city||l.city}, {seller?.state||l.state} · {seller?.seller_type==='dealer'?'Dealer':'Private Seller'}</p><div className="trustbox">✓ Buyer-focused marketplace<br/>✓ Seller information protected<br/>✓ Inspection & transportation available</div></aside></div></main></>;
}
