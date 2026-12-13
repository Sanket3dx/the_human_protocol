-- name: ListPublishedContent :many
SELECT id, content_type, slug, title, summary, published_at, updated_at
FROM content_items
WHERE status = 'published'
ORDER BY published_at DESC NULLS LAST, id DESC
LIMIT $1;
