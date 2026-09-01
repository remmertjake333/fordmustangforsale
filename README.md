# FordExcursionForSale.com — Production Foundation v0.8

v0.8 moves the project from feature completion toward production integration.

## Added in v0.8
- Production health endpoint at `/api/health`.
- Optional transactional email integration using Resend's HTTP API.
- Buyer inquiry email notification to the seller when email is configured.
- Production Vercel configuration.
- Expanded production environment template.
- Detailed Supabase, Stripe, email, Vercel, GoDaddy, and end-to-end launch checklist.
- Version bumped to 0.8.0.

## Important
No real credentials are included. Configure production secrets in Vercel/Supabase/Stripe rather than committing them to the repository.

See `docs/LAUNCH-CHECKLIST.md` for the exact production sequence.
