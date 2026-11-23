/** Allow only same-site relative paths so login and auth redirects cannot leave the site. */
export function safeInternalPath(value: string | null | undefined, fallback: string) {
  if (!value) return fallback;
  const path = value.trim();
  if (!path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) return fallback;
  if (path.includes('://') || path.includes('\\') || path.includes('\n') || path.includes('\r')) return fallback;
  return path;
}

/** Confirmation links return to this path on whatever origin the seller actually used. */
export function authCallbackUrl(origin: string, nextPath = '/dashboard?confirmed=1') {
  const base = origin.replace(/\/$/, '');
  return `${base}/auth/callback?next=${encodeURIComponent(nextPath)}`;
}

export function configuredSiteUrl() {
  const value = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '');
  return value || 'https://www.fordexcursionforsale.com';
}
