package intelligence

import (
	"log/slog"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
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
	var count int
	if err := h.db.QueryRow(c.Request.Context(), `SELECT count(*) FROM content_items WHERE status = 'published'`).Scan(&count); err != nil {
		slog.Error("count published content", "request_id", httpx.RequestID(c), "error", err)
		httpx.Error(c, http.StatusInternalServerError, "dashboard_unavailable", "The dashboard is temporarily unavailable.")
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "ready", "published_content": count})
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
