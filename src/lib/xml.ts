export const escapeXml = (value: string) => value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
export const xmlResponse = (xml: string, type = 'application/xml') => new Response(xml, { headers: { 'Content-Type': type+'; charset=utf-8' } });
