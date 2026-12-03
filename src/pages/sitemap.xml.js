import { catalog, catalogRoutes, gradientUrl } from '../lib/catalog.js';
export function GET({ site }) {
  const routes = [...catalogRoutes.map(({ url }) => url), ...catalog.map(gradientUrl), '/create/', '/privacy/', '/wallpapers/privacy/', '/terms/'];
  const urls = routes.map(url => `<url><loc>${new URL(url, site)}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
