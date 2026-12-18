-- +goose Up

CREATE TABLE community_reactions (
    id uuid PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    thread_id uuid REFERENCES community_threads(id) ON DELETE CASCADE,
    post_id uuid REFERENCES community_posts(id) ON DELETE CASCADE,
    reaction text NOT NULL DEFAULT 'signal' CHECK (reaction IN ('signal')),
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK ((thread_id IS NOT NULL) <> (post_id IS NOT NULL)),
    UNIQUE (user_id, thread_id, post_id, reaction)
);

CREATE INDEX community_reactions_thread_idx ON community_reactions (thread_id) WHERE thread_id IS NOT NULL;
CREATE INDEX community_reactions_post_idx ON community_reactions (post_id) WHERE post_id IS NOT NULL;

-- +goose Down

DROP TABLE IF EXISTS community_reactions;
