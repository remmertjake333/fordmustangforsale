export const SITE_NAME = 'FordMustangForSale.com';
export const SITE_DOMAIN = 'fordmustangforsale.com';
export const DEFAULT_SITE_URL = 'https://www.fordmustangforsale.com';

export const TRADEMARK_DISCLAIMER =
  'Not affiliated with or endorsed by Ford Motor Company. Ford and Mustang are trademarks of Ford Motor Company.';

export function siteUrl() {
  const value = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '');
  return value || DEFAULT_SITE_URL;
}

export function supabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
