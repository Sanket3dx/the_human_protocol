import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://humanprotocol.net');
  const paths = ['/', '/manifesto', '/anomalies', '/transmissions', '/occupations', '/underground'];
  const urls = paths.map((path) => `<url><loc>${new URL(path, base).toString()}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
};
