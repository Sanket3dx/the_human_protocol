-- +goose Up

CREATE TABLE community_threads (
    id uuid PRIMARY KEY,
    author_user_id uuid NOT NULL REFERENCES users(id),
    topic text NOT NULL,
    title text NOT NULL,
    body text NOT NULL,
    status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'locked', 'removed')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX community_threads_public_idx ON community_threads (status, created_at DESC);

CREATE TABLE community_posts (
    id uuid PRIMARY KEY,
    thread_id uuid NOT NULL REFERENCES community_threads(id) ON DELETE CASCADE,
    author_user_id uuid NOT NULL REFERENCES users(id),
    body text NOT NULL,
    status text NOT NULL DEFAULT 'visible' CHECK (status IN ('visible', 'hidden', 'removed')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX community_posts_thread_idx ON community_posts (thread_id, created_at ASC);

CREATE TABLE community_reports (
    id uuid PRIMARY KEY,
    reporter_user_id uuid NOT NULL REFERENCES users(id),
    thread_id uuid REFERENCES community_threads(id) ON DELETE CASCADE,
    post_id uuid REFERENCES community_posts(id) ON DELETE CASCADE,
    reason text NOT NULL,
    details text NOT NULL DEFAULT '',
    status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed', 'dismissed', 'actioned')),
    created_at timestamptz NOT NULL DEFAULT now(),
    resolved_at timestamptz,
    CHECK ((thread_id IS NOT NULL) OR (post_id IS NOT NULL))
);

CREATE INDEX community_reports_status_idx ON community_reports (status, created_at DESC);

-- +goose Down

DROP TABLE IF EXISTS community_reports;
DROP TABLE IF EXISTS community_posts;
DROP TABLE IF EXISTS community_threads;
