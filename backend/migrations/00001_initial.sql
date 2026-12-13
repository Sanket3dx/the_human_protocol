-- +goose Up

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE sources (
    id uuid PRIMARY KEY,
    canonical_url text NOT NULL UNIQUE,
    publisher text NOT NULL,
    title text NOT NULL,
    published_at timestamptz,
    accessed_at timestamptz NOT NULL,
    content_hash text,
    license_notes text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE content_items (
    id uuid PRIMARY KEY,
    content_type text NOT NULL CHECK (content_type IN ('intelligence', 'anomaly', 'occupation')),
    slug text NOT NULL,
    title text NOT NULL,
    summary text NOT NULL DEFAULT '',
    status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'in_review', 'published', 'withdrawn')),
    published_at timestamptz,
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (content_type, slug)
);

CREATE INDEX content_items_publication_idx
    ON content_items (status, published_at DESC)
    WHERE status = 'published';

CREATE TABLE evidence_records (
    id uuid PRIMARY KEY,
    source_id uuid NOT NULL REFERENCES sources(id),
    evidence_type text NOT NULL CHECK (evidence_type IN ('study', 'deployment', 'experiment', 'report', 'submission', 'other')),
    independent_summary text NOT NULL,
    context text NOT NULL DEFAULT '',
    limitations text NOT NULL DEFAULT '',
    review_state text NOT NULL DEFAULT 'unreviewed' CHECK (review_state IN ('unreviewed', 'reviewed', 'rejected')),
    reviewed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE content_sources (
    content_id uuid NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
    evidence_id uuid NOT NULL REFERENCES evidence_records(id),
    relationship text NOT NULL CHECK (relationship IN ('primary', 'supporting', 'contradicting', 'context')),
    citation_label text NOT NULL,
    PRIMARY KEY (content_id, evidence_id)
);

CREATE TABLE content_revisions (
    content_id uuid NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
    revision_number integer NOT NULL CHECK (revision_number > 0),
    title text NOT NULL,
    body_markdown text NOT NULL,
    correction_reason text,
    reviewer text,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (content_id, revision_number)
);

CREATE TABLE occupations (
    content_id uuid PRIMARY KEY REFERENCES content_items(id) ON DELETE CASCADE,
    taxonomy_system text,
    taxonomy_code text,
    display_name text NOT NULL,
    region_scope text NOT NULL,
    description text NOT NULL DEFAULT ''
);

CREATE TABLE occupation_claims (
    id uuid PRIMARY KEY,
    occupation_id uuid NOT NULL REFERENCES occupations(content_id) ON DELETE CASCADE,
    evidence_id uuid NOT NULL REFERENCES evidence_records(id),
    claim_type text NOT NULL CHECK (claim_type IN ('task_exposure', 'occupational_exposure', 'employment_change', 'displacement', 'adaptation')),
    estimate numeric,
    unit text,
    timeframe text,
    geography text,
    methodology text NOT NULL DEFAULT '',
    uncertainty text NOT NULL DEFAULT ''
);

CREATE TABLE anomalies (
    content_id uuid PRIMARY KEY REFERENCES content_items(id) ON DELETE CASCADE,
    case_no bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
    category text NOT NULL,
    environment text NOT NULL DEFAULT '',
    observed_behavior text NOT NULL,
    context text NOT NULL DEFAULT '',
    alternative_explanations text NOT NULL DEFAULT ''
);

-- +goose Down

DROP TABLE IF EXISTS anomalies;
DROP TABLE IF EXISTS occupation_claims;
DROP TABLE IF EXISTS occupations;
DROP TABLE IF EXISTS content_revisions;
DROP TABLE IF EXISTS content_sources;
DROP TABLE IF EXISTS evidence_records;
DROP INDEX IF EXISTS content_items_publication_idx;
DROP TABLE IF EXISTS content_items;
DROP TABLE IF EXISTS sources;
