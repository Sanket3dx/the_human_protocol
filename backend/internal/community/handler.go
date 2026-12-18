package community

import (
	"crypto/rand"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/the-human-protocol/backend/internal/auth"
)

type Handler struct {
	db   *pgxpool.Pool
	auth *auth.Handler
}

type threadRequest struct {
	Topic string `json:"topic"`
	Title string `json:"title"`
	Body  string `json:"body"`
}
type postRequest struct {
	Body string `json:"body"`
}
type reportRequest struct {
	ThreadID string `json:"thread_id"`
	PostID   string `json:"post_id"`
	Reason   string `json:"reason"`
	Details  string `json:"details"`
}
type reactionRequest struct {
	ThreadID string `json:"thread_id"`
	PostID   string `json:"post_id"`
}

type thread struct {
	ID            string    `json:"id"`
	Topic         string    `json:"topic"`
	Title         string    `json:"title"`
	Body          string    `json:"body"`
	AuthorName    string    `json:"author_name"`
	PostCount     int       `json:"post_count"`
	ReactionCount int       `json:"reaction_count"`
	CreatedAt     time.Time `json:"created_at"`
	Status        string    `json:"status"`
}
type post struct {
	ID            string    `json:"id"`
	ThreadID      string    `json:"thread_id"`
	Body          string    `json:"body"`
	AuthorName    string    `json:"author_name"`
	CreatedAt     time.Time `json:"created_at"`
	ReactionCount int       `json:"reaction_count"`
}

func NewHandler(db *pgxpool.Pool, authHandler *auth.Handler) *Handler {
	return &Handler{db: db, auth: authHandler}
}

func (h *Handler) ListThreads(c *gin.Context) {
	if h.db == nil {
		errorJSON(c, http.StatusServiceUnavailable, "database_unavailable", "The community is temporarily unavailable.")
		return
	}
	rows, err := h.db.Query(c.Request.Context(), `SELECT t.id::text, t.topic, t.title, t.body, u.display_name, count(DISTINCT p.id)::int, count(DISTINCT r.id)::int, t.created_at, t.status FROM community_threads t JOIN users u ON u.id = t.author_user_id LEFT JOIN community_posts p ON p.thread_id = t.id AND p.status = 'visible' LEFT JOIN community_reactions r ON r.thread_id = t.id WHERE t.status = 'open' GROUP BY t.id, u.display_name ORDER BY t.created_at DESC LIMIT 50`)
	if err != nil {
		errorJSON(c, 500, "community_unavailable", "The community is temporarily unavailable.")
		return
	}
	defer rows.Close()
	items := make([]thread, 0)
	for rows.Next() {
		var item thread
		if err := rows.Scan(&item.ID, &item.Topic, &item.Title, &item.Body, &item.AuthorName, &item.PostCount, &item.ReactionCount, &item.CreatedAt, &item.Status); err != nil {
			errorJSON(c, 500, "community_unavailable", "The community is temporarily unavailable.")
			return
		}
		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		errorJSON(c, 500, "community_unavailable", "The community is temporarily unavailable.")
		return
	}
	c.JSON(http.StatusOK, gin.H{"items": items})
}

func (h *Handler) ListPosts(c *gin.Context) {
	if h.db == nil {
		errorJSON(c, 503, "database_unavailable", "The community is temporarily unavailable.")
		return
	}
	rows, err := h.db.Query(c.Request.Context(), `SELECT p.id::text, p.thread_id::text, p.body, u.display_name, p.created_at, count(r.id)::int FROM community_posts p JOIN users u ON u.id = p.author_user_id LEFT JOIN community_reactions r ON r.post_id = p.id WHERE p.thread_id = $1 AND p.status = 'visible' GROUP BY p.id, u.display_name ORDER BY p.created_at ASC`, c.Param("id"))
	if err != nil {
		errorJSON(c, 500, "community_unavailable", "The community is temporarily unavailable.")
		return
	}
	defer rows.Close()
	items := make([]post, 0)
	for rows.Next() {
		var item post
		if err := rows.Scan(&item.ID, &item.ThreadID, &item.Body, &item.AuthorName, &item.CreatedAt, &item.ReactionCount); err != nil {
			errorJSON(c, 500, "community_unavailable", "The community is temporarily unavailable.")
			return
		}
		items = append(items, item)
	}
	c.JSON(http.StatusOK, gin.H{"items": items})
}

func (h *Handler) ToggleReaction(c *gin.Context) {
	userID, ok := h.auth.CurrentUserID(c)
	if !ok {
		errorJSON(c, 401, "not_authenticated", "Sign in to react to community content.")
		return
	}
	var input reactionRequest
	if c.ShouldBindJSON(&input) != nil || (input.ThreadID == "" && input.PostID == "") || (input.ThreadID != "" && input.PostID != "") {
		errorJSON(c, 400, "invalid_reaction", "Choose a discussion or reply to react to.")
		return
	}
	var existing string
	err := h.db.QueryRow(c.Request.Context(), `SELECT id::text FROM community_reactions WHERE user_id = $1 AND COALESCE(thread_id::text, '') = $2 AND COALESCE(post_id::text, '') = $3 AND reaction = 'signal'`, userID, input.ThreadID, input.PostID).Scan(&existing)
	if err == nil {
		if _, err = h.db.Exec(c.Request.Context(), `DELETE FROM community_reactions WHERE id = $1`, existing); err != nil {
			errorJSON(c, 500, "community_unavailable", "The reaction could not be removed.")
			return
		}
		c.JSON(http.StatusOK, gin.H{"reacted": false})
		return
	}
	id := newUUID()
	if _, err = h.db.Exec(c.Request.Context(), `INSERT INTO community_reactions (id, user_id, thread_id, post_id) VALUES ($1, $2, NULLIF($3, '')::uuid, NULLIF($4, '')::uuid)`, id, userID, input.ThreadID, input.PostID); err != nil {
		errorJSON(c, 500, "community_unavailable", "The reaction could not be saved.")
		return
	}
	c.JSON(http.StatusCreated, gin.H{"reacted": true})
}

func (h *Handler) CreateThread(c *gin.Context) {
	userID, ok := h.auth.CurrentUserID(c)
	if !ok {
		errorJSON(c, 401, "not_authenticated", "Sign in to start a discussion.")
		return
	}
	var input threadRequest
	if c.ShouldBindJSON(&input) != nil || len(strings.TrimSpace(input.Topic)) < 2 || len(strings.TrimSpace(input.Title)) < 5 || len(strings.TrimSpace(input.Body)) < 10 {
		errorJSON(c, 400, "invalid_thread", "Provide a topic, title, and a body of at least 10 characters.")
		return
	}
	id := newUUID()
	_, err := h.db.Exec(c.Request.Context(), `INSERT INTO community_threads (id, author_user_id, topic, title, body) VALUES ($1, $2, $3, $4, $5)`, id, userID, strings.TrimSpace(input.Topic), strings.TrimSpace(input.Title), strings.TrimSpace(input.Body))
	if err != nil {
		errorJSON(c, 500, "community_unavailable", "The discussion could not be created.")
		return
	}
	c.JSON(http.StatusCreated, gin.H{"id": id, "status": "open"})
}

func (h *Handler) CreatePost(c *gin.Context) {
	userID, ok := h.auth.CurrentUserID(c)
	if !ok {
		errorJSON(c, 401, "not_authenticated", "Sign in to reply.")
		return
	}
	var input postRequest
	if c.ShouldBindJSON(&input) != nil || len(strings.TrimSpace(input.Body)) < 2 {
		errorJSON(c, 400, "invalid_post", "Provide a reply.")
		return
	}
	var status string
	if err := h.db.QueryRow(c.Request.Context(), `SELECT status FROM community_threads WHERE id = $1`, c.Param("id")).Scan(&status); err != nil {
		if err == pgx.ErrNoRows {
			errorJSON(c, 404, "thread_not_found", "That discussion does not exist.")
		} else {
			errorJSON(c, 500, "community_unavailable", "The discussion is temporarily unavailable.")
		}
		return
	}
	if status != "open" {
		errorJSON(c, 409, "thread_closed", "That discussion is not accepting replies.")
		return
	}
	id := newUUID()
	_, err := h.db.Exec(c.Request.Context(), `INSERT INTO community_posts (id, thread_id, author_user_id, body) VALUES ($1, $2, $3, $4)`, id, c.Param("id"), userID, strings.TrimSpace(input.Body))
	if err != nil {
		errorJSON(c, 500, "community_unavailable", "The reply could not be created.")
		return
	}
	c.JSON(http.StatusCreated, gin.H{"id": id, "status": "visible"})
}

func (h *Handler) CreateReport(c *gin.Context) {
	userID, ok := h.auth.CurrentUserID(c)
	if !ok {
		errorJSON(c, 401, "not_authenticated", "Sign in to report content.")
		return
	}
	var input reportRequest
	if c.ShouldBindJSON(&input) != nil || strings.TrimSpace(input.Reason) == "" || (input.ThreadID == "" && input.PostID == "") {
		errorJSON(c, 400, "invalid_report", "Choose content and provide a reason.")
		return
	}
	id := newUUID()
	_, err := h.db.Exec(c.Request.Context(), `INSERT INTO community_reports (id, reporter_user_id, thread_id, post_id, reason, details) VALUES ($1, $2, NULLIF($3, '')::uuid, NULLIF($4, '')::uuid, $5, $6)`, id, userID, input.ThreadID, input.PostID, strings.TrimSpace(input.Reason), strings.TrimSpace(input.Details))
	if err != nil {
		errorJSON(c, 500, "community_unavailable", "The report could not be submitted.")
		return
	}
	c.JSON(http.StatusCreated, gin.H{"id": id, "status": "open"})
}

func errorJSON(c *gin.Context, status int, code, message string) {
	c.JSON(status, gin.H{"error": gin.H{"code": code, "message": message}})
}
func newUUID() string {
	var b [16]byte
	if _, err := rand.Read(b[:]); err != nil {
		return "00000000-0000-4000-8000-000000000000"
	}
	b[6] = (b[6] & 0x0f) | 0x40
	b[8] = (b[8] & 0x3f) | 0x80
	return fmt.Sprintf("%x-%x-%x-%x-%x", b[0:4], b[4:6], b[6:8], b[8:10], b[10:16])
}
