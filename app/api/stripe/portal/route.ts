import {NextResponse} from 'next/server';

import {createSupabaseServerClient} from '@/lib/supabase-server';

export async function POST(request:Request){
  const supabase=await createSupabaseServerClient();
  const{data:{user}}=await supabase.auth.getUser();

  if(!user)return NextResponse.json({error:'Authentication required'},{status:401});

  if(!process.env.STRIPE_SECRET_KEY||!process.env.NEXT_PUBLIC_SITE_URL){
    return NextResponse.json({error:'Stripe portal is not configured.'},{status:503});
  }

  const body=await request.json().catch(()=>null);
  const listingId=body?.listingId;

  if(!listingId){
    return NextResponse.json({error:'Listing ID is required.'},{status:400});
  }

  const {data:listing}=await supabase
    .from('listings')
    .select('id')
    .eq('id',listingId)
    .eq('seller_id',user.id)
    .maybeSingle();

  if(!listing){
    return NextResponse.json({error:'Listing not found or not owned by this account.'},{status:404});
  }

  const {data:sub}=await supabase
    .from('subscriptions')
    .select('stripe_customer_id,stripe_subscription_id')
    .eq('seller_id',user.id)
    .eq('listing_id',listingId)
    .not('stripe_customer_id','is',null)
    .not('stripe_subscription_id','is',null)
    .order('created_at',{ascending:false})
    .limit(1)
    .maybeSingle();

  if(!sub?.stripe_customer_id){
    return NextResponse.json({error:'No Stripe subscription is attached to this listing yet.'},{status:404});
  }

  const p=new URLSearchParams();
  p.set('customer',sub.stripe_customer_id);
  p.set('return_url',`${process.env.NEXT_PUBLIC_SITE_URL}/dashboard`);

  const r=await fetch('https://api.stripe.com/v1/billing_portal/sessions',{
    method:'POST',
    headers:{
      Authorization:`Bearer ${process.env.STRIPE_SECRET_KEY}`,
      'Content-Type':'application/x-www-form-urlencoded'
    },
    body:p
  });

  const d=await r.json();

  if(!r.ok){
    return NextResponse.json(
      {error:d.error?.message??'Unable to open Stripe billing portal.'},
      {status:502}
    );
  }

  return NextResponse.json({url:d.url});
}
