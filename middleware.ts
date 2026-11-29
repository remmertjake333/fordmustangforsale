import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return NextResponse.next();
  }
  const response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options)),
      },
    }
  );
  const { data: { user } } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  const protectedPath = path.startsWith('/dashboard') || path.startsWith('/sell/');

  if (protectedPath && !user) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.search = '';
    url.searchParams.set('next', `${path}${request.nextUrl.search}`);
    return redirectKeepingCookies(response, url);
  }

  if (user && path.startsWith('/sell/') && !user.email_confirmed_at) {
    const url = request.nextUrl.clone();
    url.pathname = '/sell';
    url.search = '';
    url.searchParams.set('verify', 'email');
    return redirectKeepingCookies(response, url);
  }

  if (user && path === '/sell') {
    const payment = request.nextUrl.searchParams.get('payment');
    const listingId = request.nextUrl.searchParams.get('listing_id');
    if (listingId && (payment === 'success' || payment === 'cancelled')) {
      const url = request.nextUrl.clone();
      url.pathname = payment === 'success' ? '/sell/success' : '/sell/payment';
      url.search = '';
      if (payment === 'cancelled') url.searchParams.set('payment', 'cancelled');
      url.searchParams.set('listing_id', listingId);
      return redirectKeepingCookies(response, url);
    }
  }

  return response;
}

function redirectKeepingCookies(source: NextResponse, url: URL) {
  const redirect = NextResponse.redirect(url);
  for (const cookie of source.headers.getSetCookie?.() ?? []) {
    redirect.headers.append('set-cookie', cookie);
  }
  return redirect;
}

export const config = { matcher: ['/dashboard/:path*', '/sell', '/sell/:path*'] };
