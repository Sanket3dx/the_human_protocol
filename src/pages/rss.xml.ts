import type { APIRoute } from 'astro';
import { sitePath } from '../lib/paths';
import { getPublished, recordUrl } from '../lib/catalog';
import { escapeXml as x, xmlResponse } from '../lib/xml';
export const GET: APIRoute = async ({site}) => {
  const records = (await getPublished()).filter(entry => entry.collection === 'transmissions');
  const root = new URL(sitePath('/'), site).href;
  return xmlResponse('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>The Human Protocol</title><link>'+x(root)+'</link><description>Human-reviewed intelligence briefings on artificial intelligence.</description>'+records.map(e => {
    const url=x(new URL(recordUrl(e),site).href);
    return '<item><title>'+x(e.data.title)+'</title><link>'+url+'</link><guid>'+url+'</guid><description>'+x(e.data.summary)+'</description><pubDate>'+new Date(e.data.publishedAt!).toUTCString()+'</pubDate></item>';
  }).join('')+'</channel></rss>', 'application/rss+xml');
};
