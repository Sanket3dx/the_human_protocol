import { getCollection, type CollectionEntry } from 'astro:content';
import { sitePath } from './paths';
import { recordSectionKeys, sections, type Section } from './sections';
import registry from '../data/sources.json';

export type RecordSection = Exclude<Section, 'signals-and-conspiracies'>;
export type RecordEntry = CollectionEntry<RecordSection>;
type Source = { id: string; title: string; publisher: string; url: string; accessedAt: string; publishedAt?: string };
const sources = registry as Source[];
const sourceMap = new Map<string, Source>();
for (const source of sources) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(source.id) || sourceMap.has(source.id) ||
      !source.title || !source.publisher || !/^\d{4}-\d{2}-\d{2}$/.test(source.accessedAt) ||
      !['http:', 'https:'].includes(new URL(source.url).protocol)) {
    throw new Error('Invalid or duplicate source: ' + source.id);
  }
  sourceMap.set(source.id, source);
}
export const recordUrl = (entry: RecordEntry) => sitePath('/' + entry.collection + '/' + entry.data.slug + '/');
export const sectionUrl = (section: Section) => sitePath('/' + section + '/');
export function getSources(entry: RecordEntry) {
  return [...new Set(entry.data.sourceIds)].map(id => {
    const source = sourceMap.get(id);
    if (!source) throw new Error('Unknown source ' + id + ' for ' + entry.data.recordId);
    return source;
  });
}
export function sourceById(id: string) {
  const source = sourceMap.get(id);
  if (!source) throw new Error('Unknown visualization source ' + id);
  return source;
}

let cache: Promise<RecordEntry[]> | undefined;
export function getPublished(): Promise<RecordEntry[]> {
  return cache ??= (async () => {
    const all = (await Promise.all(recordSectionKeys.map(k => getCollection(k)))).flat();
    const ids = new Set<string>();
    const urls = new Set<string>();
    for (const entry of all) {
      const d = entry.data;
      if (ids.has(d.recordId) || urls.has(recordUrl(entry))) throw new Error('Duplicate record ID or slug: ' + d.recordId);
      ids.add(d.recordId);
      urls.add(recordUrl(entry));
    }
    const publicEntries = all.filter(e => e.data.status === 'published');
    const publicIds = new Set(publicEntries.map(e => e.data.recordId));
    const seoTitles = new Set<string>();
    const seoDescriptions = new Set<string>();
    const primaryKeywords = new Set<string>();
    for (const entry of publicEntries) {
      const d = entry.data;
      if (!d.publishedAt || !d.reviewedAt || !d.sourceIds.length || !d.limitations.trim())
        throw new Error('Published record requires review date, publication date, evidence and limitations: ' + d.recordId);
      if (d.reviewedAt > d.publishedAt || (d.updatedAt && d.updatedAt < d.publishedAt))
        throw new Error('Invalid review/publication/update order: ' + d.recordId);
      if (!d.seo) throw new Error('Published record requires search title, description, topics and reader questions: ' + d.recordId);
      const key = d.seo.primaryKeyword.trim().toLowerCase();
      if (primaryKeywords.has(key) || seoTitles.has(d.seo.title) || seoDescriptions.has(d.seo.description))
        throw new Error('Duplicate SEO target, title or description: ' + d.recordId);
      primaryKeywords.add(key);
      seoTitles.add(d.seo.title);
      seoDescriptions.add(d.seo.description);
      if (new Set(d.seo.questions.map(q => q.question.trim().toLowerCase())).size !== d.seo.questions.length)
        throw new Error('Duplicate reader questions: ' + d.recordId);
      getSources(entry);
      for (const id of d.relatedIds) if (!publicIds.has(id) || id === d.recordId) throw new Error('Invalid public related record: ' + id);
      if (entry.collection === 'anomalies' && (!entry.data.observedBehavior.trim() || !entry.data.context.trim()))
        throw new Error('Anomaly requires documented behavior and context: ' + d.recordId);
      if (entry.collection === 'professions' && (!entry.data.employmentEvidence.trim() || !entry.data.affectedTasks.length))
        throw new Error('Profession requires tasks and employment evidence: ' + d.recordId);
      if ((entry.collection === 'transmissions' || entry.collection === 'power-and-wealth' || entry.collection === 'force-and-autonomy') && !entry.body?.trim())
        throw new Error('Article body is required: ' + d.recordId);
    }
    return publicEntries.sort((a,b) => b.data.publishedAt!.localeCompare(a.data.publishedAt!) || a.data.recordId.localeCompare(b.data.recordId));
  })();
}
export function relatedRecords(entry: RecordEntry, published: RecordEntry[]) {
  return published.filter(other => entry.data.relatedIds.includes(other.data.recordId));
}
export function evidenceLabel(entry: RecordEntry) {
  if (entry.collection === 'professions') return 'Employment & task evidence';
  if (entry.collection === 'power-and-wealth' || entry.data.recordId.startsWith('PWR-') || entry.data.tags.includes('wealth concentration')) return 'Economic analysis';
  if (entry.collection === 'force-and-autonomy' || entry.data.recordId.startsWith('FOR-') || entry.data.tags.includes('autonomous weapons')) return 'Force & autonomy investigation';
  if (entry.collection === 'transmissions') return 'Privacy investigation';
  if (entry.data.evidenceType === 'controlled-experiment') return 'Controlled experiment';
  if (entry.data.evidenceType === 'deployment-incident') return 'Deployment incident';
  if (entry.data.evidenceType === 'allegation') return 'Documented allegation';
  return 'Documented case file';
}
export function agendaAxis(entry: RecordEntry) {
  if (entry.collection === 'professions') return 'Work';
  if (entry.collection === 'power-and-wealth' || entry.data.recordId.startsWith('PWR-') || entry.data.tags.includes('wealth concentration')) return 'Ownership';
  if (entry.collection === 'force-and-autonomy' || entry.data.recordId.startsWith('FOR-') || entry.data.tags.includes('autonomous weapons')) return 'Force';
  if (entry.collection === 'transmissions') return 'Privacy';
  return 'Judgment';
}
export function searchRecords(published: RecordEntry[]) {
  return published.map(e => ({ title: e.data.title, summary: e.data.summary, tags: [...e.data.tags, e.data.seo!.primaryKeyword, ...e.data.seo!.relatedKeywords, agendaAxis(e)], questions: e.data.seo!.questions.map(q => q.question), searchTitle: e.data.seo!.title, section: sections[e.collection].label, url: recordUrl(e) }));
}
export function metrics(published: RecordEntry[]) {
  return { transmissions: published.filter(e => e.collection === 'transmissions').length,
    anomalies: published.filter(e => e.collection === 'anomalies').length,
    professions: published.filter(e => e.collection === 'professions').length,
    sources: new Set(published.flatMap(e => e.data.sourceIds)).size };
}
