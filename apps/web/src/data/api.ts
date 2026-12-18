export interface DashboardResponse {
  status: string;
  published_content: number;
  published_briefings: number;
  documented_anomalies: number;
  occupations_mapped: number;
  verified_sources: number;
  latest_anomaly?: AnomalySummary;
  latest_transmission?: ContentItem;
}

export interface ContentItem {
  id: string;
  content_type: string;
  slug: string;
  title: string;
  summary: string;
  published_at?: string;
  updated_at: string;
}

export interface AnomalySummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  published_at?: string;
  case_no: number;
  category: string;
}

export interface AnomalyDetail extends AnomalySummary {
  environment: string;
  observed_behavior: string;
  context: string;
  alternative_explanations: string;
  body_markdown: string;
  evidence: AnomalyEvidence[];
}

export interface AnomalyEvidence {
  citation_label: string;
  relationship: string;
  evidence_type: string;
  independent_summary: string;
  context: string;
  limitations: string;
  review_state: string;
  publisher: string;
  source_title: string;
  canonical_url: string;
  source_published_at?: string;
}

const apiBase = import.meta.env.PUBLIC_API_BASE ?? 'http://localhost:8080';

async function request<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${apiBase}${path}`);
    if (!response.ok) return null;
    return await response.json() as T;
  } catch {
    return null;
  }
}

export async function getDashboard() {
  return request<DashboardResponse>('/api/v1/dashboard');
}

export async function listPublishedAnomalies() {
  const result = await request<{ items: AnomalySummary[] }>('/api/v1/anomalies');
  return result?.items ?? [];
}

export async function getPublishedAnomaly(slug: string) {
  return request<AnomalyDetail>(`/api/v1/anomalies/${encodeURIComponent(slug)}`);
}

export async function listPublishedContent() {
  const result = await request<{ items: ContentItem[] }>('/api/v1/content');
  return result?.items ?? [];
}
