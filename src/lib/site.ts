/**
 * The site's public address, for the canonical link, the sitemap, robots.txt,
 * link previews and structured data.
 *
 * On Vercel, VERCEL_PROJECT_PRODUCTION_URL holds the production domain (a
 * custom domain once one is added, otherwise the .vercel.app one), without a
 * protocol, at build time. Preview deployments get the production address
 * too, so search engines always see one canonical URL. Locally it falls back
 * to the dev server.
 */
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = productionHost ? `https://${productionHost}` : "http://localhost:3000";
