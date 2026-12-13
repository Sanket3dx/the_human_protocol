package intelligence

import (
	"crypto/rand"
	"encoding/hex"
	"net/http"
	"regexp"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/the-human-protocol/backend/internal/platform/httpx"
)

type draftAnomalyRequest struct {
	Slug                    string `json:"slug" binding:"required"`
	Title                   string `json:"title" binding:"required"`
	Summary                 string `json:"summary" binding:"required"`
	BodyMarkdown            string `json:"body_markdown" binding:"required"`
	CanonicalURL            string `json:"canonical_url" binding:"required"`
	Publisher               string `json:"publisher" binding:"required"`
	SourceTitle             string `json:"source_title" binding:"required"`
	EvidenceType            string `json:"evidence_type" binding:"required"`
	EvidenceSummary         string `json:"evidence_summary" binding:"required"`
	Category                string `json:"category" binding:"required"`
	Environment             string `json:"environment"`
	ObservedBehavior        string `json:"observed_behavior" binding:"required"`
	Context                 string `json:"context"`
	AlternativeExplanations string `json:"alternative_explanations"`
	ModelName               string `json:"model_name"`
}

var slugPattern = regexp.MustCompile(`^[a-z0-9]+(?:-[a-z0-9]+)*$`)

func (h *Handler) CreateDraftAnomaly(c *gin.Context) {
	if h.db == nil {
		httpx.Error(c, http.StatusServiceUnavailable, "database_unavailable", "The editorial system is unavailable.")
		return
	}
	var input draftAnomalyRequest
	if err := c.ShouldBindJSON(&input); err != nil || !slugPattern.MatchString(input.Slug) {
		httpx.Error(c, http.StatusBadRequest, "invalid_anomaly", "Provide valid anomaly fields and a lowercase slug.")
		return
	}
	contentID, sourceID, evidenceID := newUUID(), newUUID(), newUUID()
	ctx := c.Request.Context()
	tx, err := h.db.Begin(ctx)
	if err != nil {
		httpx.Error(c, http.StatusInternalServerError, "editorial_unavailable", "The editorial system is unavailable.")
		return
	}
	defer tx.Rollback(ctx)
	if _, err = tx.Exec(ctx, `INSERT INTO sources (id, canonical_url, publisher, title, accessed_at) VALUES ($1, $2, $3, $4, now())`, sourceID, input.CanonicalURL, input.Publisher, input.SourceTitle); err != nil {
		editorialConflict(c, err)
		return
	}
	if _, err = tx.Exec(ctx, `INSERT INTO evidence_records (id, source_id, evidence_type, independent_summary) VALUES ($1, $2, $3, $4)`, evidenceID, sourceID, input.EvidenceType, input.EvidenceSummary); err != nil {
		editorialConflict(c, err)
		return
	}
	if _, err = tx.Exec(ctx, `INSERT INTO content_items (id, content_type, slug, title, summary, status) VALUES ($1, 'anomaly', $2, $3, $4, 'draft')`, contentID, input.Slug, input.Title, input.Summary); err != nil {
		editorialConflict(c, err)
		return
	}
	if _, err = tx.Exec(ctx, `INSERT INTO content_revisions (content_id, revision_number, title, body_markdown) VALUES ($1, 1, $2, $3)`, contentID, input.Title, input.BodyMarkdown); err != nil {
		editorialConflict(c, err)
		return
	}
	if _, err = tx.Exec(ctx, `INSERT INTO content_sources (content_id, evidence_id, relationship, citation_label) VALUES ($1, $2, 'primary', $3)`, contentID, evidenceID, input.SourceTitle); err != nil {
		editorialConflict(c, err)
		return
	}
	if _, err = tx.Exec(ctx, `INSERT INTO anomalies (content_id, category, environment, observed_behavior, context, alternative_explanations, model_name) VALUES ($1, $2, $3, $4, $5, $6, $7)`, contentID, input.Category, input.Environment, input.ObservedBehavior, input.Context, input.AlternativeExplanations, input.ModelName); err != nil {
		editorialConflict(c, err)
		return
	}
	if err = tx.Commit(ctx); err != nil {
		httpx.Error(c, http.StatusInternalServerError, "editorial_unavailable", "The editorial system is unavailable.")
		return
	}
	c.JSON(http.StatusCreated, gin.H{"id": contentID, "slug": input.Slug, "status": "draft", "evidence_id": evidenceID})
}

func (h *Handler) ReviewAnomaly(c *gin.Context) {
	if h.db == nil {
		httpx.Error(c, http.StatusServiceUnavailable, "database_unavailable", "The editorial system is unavailable.")
		return
	}
	ctx := c.Request.Context()
	result, err := h.db.Exec(ctx, `UPDATE content_items SET status = 'in_review', updated_at = now() WHERE content_type = 'anomaly' AND slug = $1 AND status = 'draft'`, c.Param("slug"))
	if err != nil {
		httpx.Error(c, http.StatusInternalServerError, "editorial_unavailable", "The editorial system is unavailable.")
		return
	}
	if result.RowsAffected() == 0 {
		httpx.Error(c, http.StatusConflict, "invalid_transition", "Only draft anomaly cases can enter review.")
		return
	}
	if _, err = h.db.Exec(ctx, `UPDATE evidence_records SET review_state = 'reviewed', reviewed_at = now() WHERE id IN (SELECT cs.evidence_id FROM content_sources cs JOIN content_items ci ON ci.id = cs.content_id WHERE ci.slug = $1)`, c.Param("slug")); err != nil {
		httpx.Error(c, http.StatusInternalServerError, "editorial_unavailable", "The editorial system is unavailable.")
		return
	}
	c.JSON(http.StatusOK, gin.H{"slug": c.Param("slug"), "status": "in_review"})
}

func (h *Handler) PublishAnomaly(c *gin.Context) {
	if h.db == nil {
		httpx.Error(c, http.StatusServiceUnavailable, "database_unavailable", "The editorial system is unavailable.")
		return
	}
	ctx := c.Request.Context()
	var contentID string
	err := h.db.QueryRow(ctx, `SELECT ci.id FROM content_items ci WHERE ci.content_type = 'anomaly' AND ci.slug = $1 AND ci.status = 'in_review' AND EXISTS (SELECT 1 FROM content_sources cs JOIN evidence_records er ON er.id = cs.evidence_id WHERE cs.content_id = ci.id AND er.review_state = 'reviewed')`, c.Param("slug")).Scan(&contentID)
	if err != nil {
		httpx.Error(c, http.StatusConflict, "not_ready_to_publish", "The anomaly must be in review with reviewed evidence before publishing.")
		return
	}
	if _, err = h.db.Exec(ctx, `UPDATE content_items SET status = 'published', published_at = now(), updated_at = now() WHERE id = $1`, contentID); err != nil {
		httpx.Error(c, http.StatusInternalServerError, "editorial_unavailable", "The editorial system is unavailable.")
		return
	}
	c.JSON(http.StatusOK, gin.H{"slug": c.Param("slug"), "status": "published"})
}

func editorialConflict(c *gin.Context, err error) {
	if strings.Contains(err.Error(), "duplicate") || strings.Contains(err.Error(), "unique") {
		httpx.Error(c, http.StatusConflict, "editorial_conflict", "An editorial record with that identity already exists.")
		return
	}
	httpx.Error(c, http.StatusInternalServerError, "editorial_unavailable", "The editorial system is unavailable.")
}

func newUUID() string {
	var bytes [16]byte
	if _, err := rand.Read(bytes[:]); err != nil {
		return hex.EncodeToString(bytes[:])
	}
	bytes[6] = (bytes[6] & 0x0f) | 0x40
	bytes[8] = (bytes[8] & 0x3f) | 0x80
	value := hex.EncodeToString(bytes[:])
	return value[:8] + "-" + value[8:12] + "-" + value[12:16] + "-" + value[16:20] + "-" + value[20:]
}
