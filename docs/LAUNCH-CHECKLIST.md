# FordExcursionForSale.com — v0.8 Launch Checklist

## 1. Supabase production
- Create the production Supabase project.
- Run `supabase/database.sql` in the SQL editor.
- Confirm Auth email verification and redirect URLs use the production domain.
- Create/confirm the `listing-photos` public bucket and storage policies.
- Create the first admin by setting Auth `app_metadata` to `{"role":"admin"}`.
- Test RLS as anonymous, buyer, seller, and admin users.

## 2. Stripe production
- Create a recurring $29/month Price and set `STRIPE_PRICE_ID`.
- Set the production secret key.
- Create a webhook endpoint at `/api/stripe/webhook`.
- Subscribe the endpoint to Checkout completion, subscription updates/deletions, and invoice payment failures.
- Set `STRIPE_WEBHOOK_SECRET` from the production webhook signing secret.
- Enable the Stripe Customer Portal and configure cancellation/payment-method behavior.

## 3. Email (optional but recommended)
- Create a Resend account and verify the sending domain.
- Set `RESEND_API_KEY` and `EMAIL_FROM`.
- Test inquiry delivery and payment-related notification workflows.

## 4. Vercel
- Import the project into Vercel.
- Set all variables from `.env.example` in Production, Preview, and Development as appropriate.
- Deploy and open `/api/health`. It should return HTTP 200 with `ok: true`.

## 5. GoDaddy DNS
- Keep the domain registered at GoDaddy.
- Point the required DNS records to the Vercel project using the values Vercel provides.
- Do not change nameservers or records until the Vercel domain setup has been added to the project.

## 6. End-to-end acceptance test
1. Create a fresh seller account.
2. Verify the email and sign in.
3. Create an Excursion draft.
4. Upload several valid photos and confirm Storage URLs load.
5. Preview the listing.
6. Complete a Stripe test checkout in the test environment.
7. Confirm the webhook changes the listing from `pending_payment` to `active`.
8. Open the listing in Browse while signed out.
9. Submit a buyer inquiry.
10. Confirm the seller sees the inquiry and receives email if configured.
11. Mark the vehicle sold.
12. Confirm the listing disappears from public Browse/search.
13. Test cancellation/failure behavior with Stripe test events.
14. Test admin moderation and featured listing controls.

## 7. Before public advertising
- Replace all demo inventory, placeholder testimonials, and placeholder claims.
- Review Terms, Privacy, Refund/Cancellation, and marketplace disclaimer with counsel.
- Confirm the $29/month offer and cancellation/refund policy match the Stripe product.
- Test the site on current iPhone and Android browsers.
- Submit the sitemap to Google Search Console after the production domain is live.
