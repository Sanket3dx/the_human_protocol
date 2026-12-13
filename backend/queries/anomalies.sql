-- name: ListPublishedAnomalies :many
SELECT c.id, c.slug, c.title, c.summary, c.published_at, c.updated_at,
       a.case_no, a.category, a.environment, a.observed_behavior,
       a.context, a.alternative_explanations
FROM content_items c
JOIN anomalies a ON a.content_id = c.id
WHERE c.content_type = 'anomaly' AND c.status = 'published'
ORDER BY c.published_at DESC NULLS LAST, c.id DESC
LIMIT $1;

-- name: GetPublishedAnomaly :one
SELECT c.id, c.slug, c.title, c.summary, c.published_at, c.updated_at,
       a.case_no, a.category, a.environment, a.observed_behavior,
       a.context, a.alternative_explanations,
       r.body_markdown
FROM content_items c
JOIN anomalies a ON a.content_id = c.id
JOIN content_revisions r ON r.content_id = c.id
WHERE c.content_type = 'anomaly'
  AND c.status = 'published'
  AND c.slug = $1
  AND r.revision_number = (
    SELECT max(r2.revision_number)
    FROM content_revisions r2
    WHERE r2.content_id = c.id
  );
