# FordMustangForSale.com — what to create before go-live

This branch (`mustang-site`) is a Mustang marketplace built from the Excursion codebase. Nothing here has been applied to Supabase, Stripe, Vercel, or DNS. `main` still deploys fordexcursionforsale.com. Do not merge this branch into that repository's `main`.

Move this branch into a **new** GitHub repository, then connect that repository to a **new** Vercel project.

## 1. GitHub repository

1. Create a new empty repository. Do not initialize it with a README if you are about to push this history.
2. From this checkout, push `mustang-site` to that repository's default branch (or push the branch and set it as the default).
3. Do not add this code as a commit on the Excursion repository's `main`.

## 2. Supabase project and environment variables

1. Create a new Supabase project. Do not reuse the Excursion project.
2. In the SQL editor, run `supabase/migrations/20261129120000_mustang_marketplace.sql` once. The same statements are in `supabase/database.sql`.
3. Authentication → Providers → Email:
   - Enable email signups.
   - Turn **Confirm email** on. The database refuses a listing insert until `email_confirmed_at` is set.
4. Authentication → URL configuration:
   - Site URL: `https://www.fordmustangforsale.com`
   - Redirect URLs: `https://www.fordmustangforsale.com/auth/callback` and `http://localhost:3000/auth/callback`
5. Confirm the public `listing-photos` storage bucket exists (the migration creates it) and that the three storage policies are present.
6. Create the first admin: Authentication → Users → the user → App Metadata:

   ```json
   { "role": "admin" }
   ```

   Admins can open `/admin`, review listing reports, and toggle **Verified** and **Phone verified**. Sellers cannot set those flags; a trigger resets them.

7. Copy these into the host's environment (names only — do not commit values):

   | Name | Where it comes from |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API → Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API → anon public key |
   | `SUPABASE_SERVICE_ROLE_KEY` | Project Settings → API → service_role key. Server only. |

Phone verification is an admin badge, not an SMS integration. There is no Twilio (or similar) project to create unless you later want automatic phone checks.

## 3. Stripe product, price, and webhook

1. In the Stripe account you want for this domain, create a Product such as "Mustang listing" and a **recurring Price of $29.00 USD per month**.
2. Copy the Price ID (`price_...`) into `STRIPE_PRICE_ID`. Checkout uses that variable and no other price id.
3. Set `STRIPE_SECRET_KEY` to the secret key for the same mode (test key while testing, live key at launch).
4. Developers → Webhooks → Add endpoint:
   - URL: `https://www.fordmustangforsale.com/api/stripe/webhook`
   - Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, `invoice.payment_failed`
5. Copy that endpoint's signing secret into `STRIPE_WEBHOOK_SECRET`.
6. Settings → Billing → Customer portal: enable it, and allow customers to cancel and update their payment method. Test mode and live mode each have their own portal settings.
7. Optional: `NEXT_PUBLIC_LISTING_PRICE_CENTS=2900` only changes the price **shown** on the site. The amount Stripe charges is the Price you created.

The webhook records the amount Stripe actually charged, including a $0 first invoice from a 100%-off promotion code. Renewal invoices (`invoice.paid`) record the amount collected on that invoice. It does not create Products, Prices, or promotion codes. Create the dealer code (for example `FIRSTMONTHFREE`, 100% off, duration once, limited to the listing product) in the Stripe Dashboard.

## 4. Email (optional, recommended)

1. Create a Resend account and verify `fordmustangforsale.com`.
2. Set `RESEND_API_KEY`.
3. Set `EMAIL_FROM`, for example `FordMustangForSale.com <noreply@fordmustangforsale.com>`.
4. Set `CONTACT_TO` to the inbox that should receive the public contact form. Buyer inquiries are stored for the seller either way and are also emailed to the seller when Resend is configured.

## 5. Vercel project

1. Import the **new** GitHub repository. Do not attach this branch to the existing Excursion Vercel project.
2. Framework preset: Next.js.
3. Add every variable from `.env.example` for Production. Use the live Stripe key, live price id, and live webhook secret only on Production. Use test values on Preview if you want.
4. Set `NEXT_PUBLIC_SITE_URL` to `https://www.fordmustangforsale.com` with no trailing slash.
5. Deploy. Open `/api/health`. It should return HTTP 200 and `"ok": true` once the public Supabase variables are present.

## 6. DNS for fordmustangforsale.com

1. In the new Vercel project, add the domains `fordmustangforsale.com` and `www.fordmustangforsale.com`.
2. At the registrar, create only the records Vercel shows you (usually an A record for the apex and a CNAME for `www`).
3. Prefer `www` as the canonical host and redirect the apex to it, matching `NEXT_PUBLIC_SITE_URL`.
4. Do not change the DNS for fordexcursionforsale.com.

## 7. Before you advertise

1. Seller listing photos still come from uploads. The hero, blog, and social images in `public/images` are credited in `public/images/CREDITS.md`.
2. The two starter posts are published (`draft: false`) and are included in the sitemap and `/blog/rss.xml`. Set `draft: true` on a post to hide it from both.
3. Read Terms, Privacy, and Refund with counsel. The footer disclaimer must stay: "Not affiliated with or endorsed by Ford Motor Company. Ford and Mustang are trademarks of Ford Motor Company."
4. Run through one listing with a new email-confirmed seller, a Stripe test payment, a buyer inquiry, a listing report in `/admin`, and the verified toggle.

## Blog portability

The blog does not use Supabase. To copy it onto the Excursion site later, copy `content/blog/`, `lib/blog.ts`, and `app/blog/`, then add a nav link.
