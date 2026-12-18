package intelligence

import (
	"errors"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/the-human-protocol/backend/internal/platform/httpx"
)

type anomalySummary struct {
	ID          string     `json:"id"`
	Slug        string     `json:"slug"`
	Title       string     `json:"title"`
	Summary     string     `json:"summary"`
	PublishedAt *time.Time `json:"published_at,omitempty"`
	CaseNo      int64      `json:"case_no"`
	Category    string     `json:"category"`
}

type anomalyDetail struct {
	anomalySummary
	Environment             string            `json:"environment"`
	ObservedBehavior        string            `json:"observed_behavior"`
	Context                 string            `json:"context"`
	AlternativeExplanations string            `json:"alternative_explanations"`
	BodyMarkdown            string            `json:"body_markdown"`
	Evidence                []anomalyEvidence `json:"evidence"`
}

type anomalyEvidence struct {
	CitationLabel      string     `json:"citation_label"`
	Relationship       string     `json:"relationship"`
	EvidenceType       string     `json:"evidence_type"`
	IndependentSummary string     `json:"independent_summary"`
	Context            string     `json:"context"`
	Limitations        string     `json:"limitations"`
	ReviewState        string     `json:"review_state"`
	Publisher          string     `json:"publisher"`
	SourceTitle        string     `json:"source_title"`
	CanonicalURL       string     `json:"canonical_url"`
	SourcePublishedAt  *time.Time `json:"source_published_at,omitempty"`
}

func (h *Handler) ListAnomalies(c *gin.Context) {
	if h.queries == nil {
		httpx.Error(c, http.StatusServiceUnavailable, "database_unavailable", "The anomaly archive is temporarily unavailable.")
		return
	}
	rows, err := h.queries.ListPublishedAnomalies(c.Request.Context(), 20)
	if err != nil {
		httpx.Error(c, http.StatusInternalServerError, "anomalies_unavailable", "The anomaly archive is temporarily unavailable.")
		return
	}
	items := make([]anomalySummary, 0, len(rows))
	for _, row := range rows {
		item := anomalySummary{ID: row.ID.String(), Slug: row.Slug, Title: row.Title, Summary: row.Summary, Category: row.Category}
		if row.PublishedAt.Valid {
			value := row.PublishedAt.Time
			item.PublishedAt = &value
		}
		if row.CaseNo.Valid {
			item.CaseNo = row.CaseNo.Int64
		}
		items = append(items, item)
	}
	c.JSON(http.StatusOK, gin.H{"items": items})
}

func (h *Handler) GetAnomaly(c *gin.Context) {
	if h.queries == nil {
		httpx.Error(c, http.StatusServiceUnavailable, "database_unavailable", "The anomaly archive is temporarily unavailable.")
		return
	}
	row, err := h.queries.GetPublishedAnomaly(c.Request.Context(), c.Param("slug"))
	if errors.Is(err, pgx.ErrNoRows) {
		httpx.Error(c, http.StatusNotFound, "anomaly_not_found", "That anomaly case does not exist.")
		return
	}
	if err != nil {
		httpx.Error(c, http.StatusInternalServerError, "anomaly_unavailable", "The anomaly case is temporarily unavailable.")
		return
	}
	item := anomalyDetail{anomalySummary: anomalySummary{ID: row.ID.String(), Slug: row.Slug, Title: row.Title, Summary: row.Summary, Category: row.Category}, Environment: row.Environment, ObservedBehavior: row.ObservedBehavior, Context: row.Context, AlternativeExplanations: row.AlternativeExplanations, BodyMarkdown: row.BodyMarkdown, Evidence: make([]anomalyEvidence, 0)}
	if row.PublishedAt.Valid {
		value := row.PublishedAt.Time
		item.PublishedAt = &value
	}
	if row.CaseNo.Valid {
		item.CaseNo = row.CaseNo.Int64
	}
	evidenceRows, err := h.db.Query(c.Request.Context(), `
		SELECT cs.citation_label, cs.relationship, er.evidence_type, er.independent_summary,
		       er.context, er.limitations, er.review_state, s.publisher, s.title,
		       s.canonical_url, s.published_at
		FROM content_sources cs
		JOIN evidence_records er ON er.id = cs.evidence_id
		JOIN sources s ON s.id = er.source_id
		JOIN content_items ci ON ci.id = cs.content_id
		WHERE ci.content_type = 'anomaly' AND ci.status = 'published' AND ci.slug = $1
		ORDER BY CASE cs.relationship WHEN 'primary' THEN 0 WHEN 'supporting' THEN 1 ELSE 2 END, s.title`, c.Param("slug"))
	if err != nil {
		httpx.Error(c, http.StatusInternalServerError, "evidence_unavailable", "The evidence for this anomaly is temporarily unavailable.")
		return
	}
	defer evidenceRows.Close()
	for evidenceRows.Next() {
		var evidence anomalyEvidence
		if err := evidenceRows.Scan(&evidence.CitationLabel, &evidence.Relationship, &evidence.EvidenceType, &evidence.IndependentSummary, &evidence.Context, &evidence.Limitations, &evidence.ReviewState, &evidence.Publisher, &evidence.SourceTitle, &evidence.CanonicalURL, &evidence.SourcePublishedAt); err != nil {
			httpx.Error(c, http.StatusInternalServerError, "evidence_unavailable", "The evidence for this anomaly is temporarily unavailable.")
			return
		}
		item.Evidence = append(item.Evidence, evidence)
	}
	if err := evidenceRows.Err(); err != nil {
		httpx.Error(c, http.StatusInternalServerError, "evidence_unavailable", "The evidence for this anomaly is temporarily unavailable.")
		return
	}
	c.JSON(http.StatusOK, item)
}
