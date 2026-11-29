# FordMustangForSale.com

Mustang marketplace for shoppers and sellers, built with Next.js, Supabase, Stripe, and Vercel. Listings run from 1964½ through the current generation. Sellers confirm an email before they can post. An admin can mark an account verified and, optionally, phone-verified. Buyers can report a listing into `/admin`.

This work lives on the `mustang-site` branch so it can move to its own repository. Do not merge it into the Excursion site's `main`.

No credentials belong in the repo. Copy `.env.example` and follow `SETUP.md` for the GitHub repo, Supabase project, Stripe price, webhook, Vercel project, and DNS.

```bash
npm install
npm test
npm run lint
npm run build
npm run dev
```

Without Supabase environment variables, the home page, search, and `/listing/sample` render labeled placeholder cars so the layout can be reviewed. Those cars are not for sale.

The blog is markdown files in `content/blog`. Drafts are marked DRAFT and are omitted from the sitemap and `/blog/rss.xml`.
