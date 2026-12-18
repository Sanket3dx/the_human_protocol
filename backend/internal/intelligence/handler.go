package intelligence

import (
	"log/slog"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	store "github.com/the-human-protocol/backend/internal/platform/db"
	"github.com/the-human-protocol/backend/internal/platform/httpx"
)

type Handler struct {
	db      *pgxpool.Pool
	queries *store.Queries
}

type contentItem struct {
	ID          string     `json:"id"`
	ContentType string     `json:"content_type"`
	Slug        string     `json:"slug"`
	Title       string     `json:"title"`
	Summary     string     `json:"summary"`
	PublishedAt *time.Time `json:"published_at,omitempty"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

type dashboardResponse struct {
	Status              string          `json:"status"`
	PublishedContent    int             `json:"published_content"`
	PublishedBriefings  int             `json:"published_briefings"`
	DocumentedAnomalies int             `json:"documented_anomalies"`
	OccupationsMapped   int             `json:"occupations_mapped"`
	VerifiedSources     int             `json:"verified_sources"`
	LatestTransmission  *contentItem    `json:"latest_transmission,omitempty"`
	LatestAnomaly       *anomalySummary `json:"latest_anomaly,omitempty"`
}

func NewHandler(db *pgxpool.Pool) *Handler {
	if db == nil {
		return &Handler{}
	}
	return &Handler{db: db, queries: store.New(db)}
}

func (h *Handler) Ready(c *gin.Context) {
	if h.db == nil || h.db.Ping(c.Request.Context()) != nil {
		httpx.Error(c, http.StatusServiceUnavailable, "database_unavailable", "The service is not ready.")
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "ready", "checks": gin.H{"database": "ok"}})
}

func (h *Handler) Dashboard(c *gin.Context) {
	if h.db == nil {
		httpx.Error(c, http.StatusServiceUnavailable, "database_unavailable", "Published intelligence is temporarily unavailable.")
		return
	}
	var response dashboardResponse
	if err := h.db.QueryRow(c.Request.Context(), `
		SELECT
			count(*) FILTER (WHERE status = 'published'),
			count(*) FILTER (WHERE status = 'published' AND content_type = 'intelligence'),
			count(*) FILTER (WHERE status = 'published' AND content_type = 'anomaly'),
			count(*) FILTER (WHERE status = 'published' AND content_type = 'occupation'),
			(SELECT count(DISTINCT s.id)
			 FROM content_sources cs
			 JOIN evidence_records er ON er.id = cs.evidence_id
			 JOIN sources s ON s.id = er.source_id
			 JOIN content_items pci ON pci.id = cs.content_id
			 WHERE pci.status = 'published' AND er.review_state = 'reviewed')
		FROM content_items`).Scan(&response.PublishedContent, &response.PublishedBriefings, &response.DocumentedAnomalies, &response.OccupationsMapped, &response.VerifiedSources); err != nil {
		slog.Error("count published content", "request_id", httpx.RequestID(c), "error", err)
		httpx.Error(c, http.StatusInternalServerError, "dashboard_unavailable", "The dashboard is temporarily unavailable.")
		return
	}
	response.Status = "ready"
	var transmission contentItem
	if err := h.db.QueryRow(c.Request.Context(), `SELECT id, content_type, slug, title, summary, published_at, updated_at FROM content_items WHERE content_type = 'intelligence' AND status = 'published' ORDER BY published_at DESC NULLS LAST, updated_at DESC LIMIT 1`).Scan(&transmission.ID, &transmission.ContentType, &transmission.Slug, &transmission.Title, &transmission.Summary, &transmission.PublishedAt, &transmission.UpdatedAt); err == nil {
		response.LatestTransmission = &transmission
	} else if err != pgx.ErrNoRows {
		slog.Error("load latest transmission", "request_id", httpx.RequestID(c), "error", err)
	}
	if anomalies := h.queries; anomalies != nil {
		rows, err := anomalies.ListPublishedAnomalies(c.Request.Context(), 1)
		if err == nil && len(rows) == 1 {
			row := rows[0]
			response.LatestAnomaly = &anomalySummary{ID: row.ID.String(), Slug: row.Slug, Title: row.Title, Summary: row.Summary, Category: row.Category, CaseNo: row.CaseNo.Int64}
		}
	}
	c.JSON(http.StatusOK, response)
}

func (h *Handler) ListPublished(c *gin.Context) {
	if h.db == nil {
		httpx.Error(c, http.StatusServiceUnavailable, "database_unavailable", "Published intelligence is temporarily unavailable.")
		return
	}
	limit := 20
	if raw := c.Query("limit"); raw != "" {
		parsed, err := strconv.Atoi(raw)
		if err != nil || parsed < 1 || parsed > 100 {
			httpx.Error(c, http.StatusBadRequest, "invalid_limit", "limit must be between 1 and 100.")
			return
		}
		limit = parsed
	}
	rows, err := h.queries.ListPublishedContent(c.Request.Context(), int32(limit))
	if err != nil {
		slog.Error("list published content", "request_id", httpx.RequestID(c), "error", err)
		httpx.Error(c, http.StatusInternalServerError, "content_unavailable", "Published intelligence is temporarily unavailable.")
		return
	}
	items := make([]contentItem, 0, len(rows))
	for _, row := range rows {
		item := contentItem{ID: row.ID.String(), ContentType: row.ContentType, Slug: row.Slug, Title: row.Title, Summary: row.Summary, UpdatedAt: row.UpdatedAt.Time}
		if row.PublishedAt.Valid {
			publishedAt := row.PublishedAt.Time
			item.PublishedAt = &publishedAt
		}
		items = append(items, item)
	}
	c.JSON(http.StatusOK, gin.H{"items": items, "limit": limit})
}
