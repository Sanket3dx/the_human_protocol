import type { APIRoute } from 'astro';
import { sitePath } from '../lib/paths';
import { getPublished, recordUrl, sectionUrl } from '../lib/catalog';
import { sectionKeys } from '../lib/sections';
import { escapeXml, xmlResponse } from '../lib/xml';
export const GET: APIRoute = async ({site}) => {
  const paths: {path:string; date?:string}[] = ['/', '/manifesto/', '/methodology/', '/corrections/', '/tracker/', ...sectionKeys.map(sectionUrl)].map(path => ({path}));
  for (const entry of await getPublished()) paths.push({path:recordUrl(entry),date:entry.data.updatedAt ?? entry.data.publishedAt});
  return xmlResponse('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(({path,date})=>'<url><loc>'+escapeXml(new URL(sitePath(path),site).href)+'</loc>'+(date?'<lastmod>'+date+'</lastmod>':'')+'</url>').join('')+'</urlset>');
};
