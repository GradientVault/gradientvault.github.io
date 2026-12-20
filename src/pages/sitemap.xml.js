import { collections } from '../lib/collections.js';
import { catalog, catalogRoutes, gradientUrl } from '../lib/siteCatalog.js';
export function GET({ site }) {
  const routes = [...catalogRoutes.map(({ url }) => url), ...collections.map(({ url }) => url), ...catalog.map(gradientUrl), '/create/', '/wallpapers/', '/mesh/', '/animated/', '/privacy/', '/wallpapers/privacy/', '/terms/'];
  const urls = routes.map(url => `<url><loc>${new URL(url, site)}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
