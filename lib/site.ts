/**
 * Public origin for absolute URLs (metadataBase, demo media):
 * NEXT_PUBLIC_SITE_URL, else Vercel's production domain, else walimatul.my.
 * Development with nothing set uses localhost.
 */
export function siteOrigin(env: NodeJS.ProcessEnv = process.env): string {
  if (env.NEXT_PUBLIC_SITE_URL) return env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (env.NODE_ENV === "development") return "http://localhost:3000";
  return "https://walimatul.my";
}
