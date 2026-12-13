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
	Environment             string `json:"environment"`
	ObservedBehavior        string `json:"observed_behavior"`
	Context                 string `json:"context"`
	AlternativeExplanations string `json:"alternative_explanations"`
	BodyMarkdown            string `json:"body_markdown"`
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
	item := anomalyDetail{anomalySummary: anomalySummary{ID: row.ID.String(), Slug: row.Slug, Title: row.Title, Summary: row.Summary, Category: row.Category}, Environment: row.Environment, ObservedBehavior: row.ObservedBehavior, Context: row.Context, AlternativeExplanations: row.AlternativeExplanations, BodyMarkdown: row.BodyMarkdown}
	if row.PublishedAt.Valid {
		value := row.PublishedAt.Time
		item.PublishedAt = &value
	}
	if row.CaseNo.Valid {
		item.CaseNo = row.CaseNo.Int64
	}
	c.JSON(http.StatusOK, item)
}
