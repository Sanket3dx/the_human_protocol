package auth

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"net/http"
	"regexp"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/crypto/bcrypt"
)

const sessionDuration = 30 * 24 * time.Hour

var emailPattern = regexp.MustCompile(`^[^@\s]+@[^@\s]+\.[^@\s]+$`)

type Handler struct {
	db         *pgxpool.Pool
	production bool
}

type credentialsRequest struct {
	Email       string `json:"email"`
	Password    string `json:"password"`
	DisplayName string `json:"display_name"`
}

type profileUpdateRequest struct {
	DisplayName     string `json:"display_name"`
	CurrentPassword string `json:"current_password"`
	NewPassword     string `json:"new_password"`
}

type userResponse struct {
	ID          string   `json:"id"`
	Email       string   `json:"email"`
	DisplayName string   `json:"display_name"`
	Roles       []string `json:"roles"`
}

func NewHandler(db *pgxpool.Pool, production bool) *Handler {
	return &Handler{db: db, production: production}
}

func (h *Handler) Register(c *gin.Context) {
	if h.db == nil {
		writeError(c, http.StatusServiceUnavailable, "database_unavailable", "Authentication is temporarily unavailable.")
		return
	}
	var input credentialsRequest
	if err := c.ShouldBindJSON(&input); err != nil || !validCredentials(input.Email, input.Password) {
		writeError(c, http.StatusBadRequest, "invalid_credentials", "Provide a valid email and a password of at least 12 characters.")
		return
	}
	email := strings.ToLower(strings.TrimSpace(input.Email))
	hash, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	if err != nil {
		writeError(c, http.StatusInternalServerError, "password_unavailable", "The account could not be created.")
		return
	}
	userID := newUUID()
	ctx := c.Request.Context()
	_, err = h.db.Exec(ctx, `INSERT INTO users (id, email, password_hash, display_name) VALUES ($1, $2, $3, $4)`, userID, email, string(hash), strings.TrimSpace(input.DisplayName))
	if err != nil {
		if strings.Contains(strings.ToLower(err.Error()), "duplicate") || strings.Contains(strings.ToLower(err.Error()), "unique") {
			writeError(c, http.StatusConflict, "account_exists", "An account with that email already exists.")
			return
		}
		writeError(c, http.StatusInternalServerError, "account_unavailable", "The account could not be created.")
		return
	}
	if _, err = h.db.Exec(ctx, `INSERT INTO user_roles (user_id, role_id) SELECT $1, id FROM roles WHERE slug = 'member'`, userID); err != nil {
		writeError(c, http.StatusInternalServerError, "role_unavailable", "The account role could not be created.")
		return
	}
	user, err := h.userByID(ctx, userID)
	if err != nil {
		writeError(c, http.StatusInternalServerError, "account_unavailable", "The account could not be loaded.")
		return
	}
	if err := h.startSession(c, user.ID); err != nil {
		writeError(c, http.StatusInternalServerError, "session_unavailable", "The account was created but could not be signed in.")
		return
	}
	c.JSON(http.StatusCreated, user)
}

func (h *Handler) Login(c *gin.Context) {
	if h.db == nil {
		writeError(c, http.StatusServiceUnavailable, "database_unavailable", "Authentication is temporarily unavailable.")
		return
	}
	var input credentialsRequest
	if err := c.ShouldBindJSON(&input); err != nil {
		writeError(c, http.StatusBadRequest, "invalid_credentials", "Provide an email and password.")
		return
	}
	var user userResponse
	var passwordHash string
	var status string
	err := h.db.QueryRow(c.Request.Context(), `SELECT id::text, email, display_name, status FROM users WHERE email = $1`, strings.ToLower(strings.TrimSpace(input.Email))).Scan(&user.ID, &user.Email, &user.DisplayName, &status)
	if err != nil || status != "active" {
		writeError(c, http.StatusUnauthorized, "invalid_credentials", "Email or password is incorrect.")
		return
	}
	if err = h.db.QueryRow(c.Request.Context(), `SELECT password_hash FROM users WHERE id = $1`, user.ID).Scan(&passwordHash); err != nil || bcrypt.CompareHashAndPassword([]byte(passwordHash), []byte(input.Password)) != nil {
		writeError(c, http.StatusUnauthorized, "invalid_credentials", "Email or password is incorrect.")
		return
	}
	user, err = h.userByID(c.Request.Context(), user.ID)
	if err != nil || h.startSession(c, user.ID) != nil {
		writeError(c, http.StatusInternalServerError, "session_unavailable", "The account could not be signed in.")
		return
	}
	c.JSON(http.StatusOK, user)
}

func (h *Handler) Me(c *gin.Context) {
	userID, ok := h.sessionUserID(c)
	if !ok {
		writeError(c, http.StatusUnauthorized, "not_authenticated", "Sign in to access this account.")
		return
	}
	user, err := h.userByID(c.Request.Context(), userID)
	if err != nil {
		writeError(c, http.StatusUnauthorized, "not_authenticated", "Sign in to access this account.")
		return
	}
	c.JSON(http.StatusOK, user)
}

func (h *Handler) UpdateMe(c *gin.Context) {
	userID, ok := h.sessionUserID(c)
	if !ok {
		writeError(c, http.StatusUnauthorized, "not_authenticated", "Sign in to update your profile.")
		return
	}
	var input profileUpdateRequest
	if err := c.ShouldBindJSON(&input); err != nil || (input.NewPassword != "" && len(input.NewPassword) < 12) {
		writeError(c, http.StatusBadRequest, "invalid_profile", "Use a valid display name and a new password of at least 12 characters.")
		return
	}
	ctx := c.Request.Context()
	if strings.TrimSpace(input.DisplayName) != "" {
		if _, err := h.db.Exec(ctx, `UPDATE users SET display_name = $1, updated_at = now() WHERE id = $2`, strings.TrimSpace(input.DisplayName), userID); err != nil {
			writeError(c, http.StatusInternalServerError, "profile_unavailable", "The profile could not be updated.")
			return
		}
	}
	if input.NewPassword != "" {
		var currentHash string
		if err := h.db.QueryRow(ctx, `SELECT password_hash FROM users WHERE id = $1`, userID).Scan(&currentHash); err != nil || bcrypt.CompareHashAndPassword([]byte(currentHash), []byte(input.CurrentPassword)) != nil {
			writeError(c, http.StatusUnauthorized, "invalid_password", "Current password is incorrect.")
			return
		}
		newHash, err := bcrypt.GenerateFromPassword([]byte(input.NewPassword), bcrypt.DefaultCost)
		if err != nil {
			writeError(c, http.StatusInternalServerError, "password_unavailable", "The password could not be changed.")
			return
		}
		if _, err = h.db.Exec(ctx, `UPDATE users SET password_hash = $1, updated_at = now() WHERE id = $2`, string(newHash), userID); err != nil {
			writeError(c, http.StatusInternalServerError, "password_unavailable", "The password could not be changed.")
			return
		}
	}
	user, err := h.userByID(ctx, userID)
	if err != nil {
		writeError(c, http.StatusInternalServerError, "profile_unavailable", "The profile could not be loaded.")
		return
	}
	c.JSON(http.StatusOK, user)
}

func (h *Handler) CurrentUserID(c *gin.Context) (string, bool) {
	return h.sessionUserID(c)
}

func (h *Handler) Logout(c *gin.Context) {
	if token, err := c.Cookie("hp_session"); err == nil {
		_, _ = h.db.Exec(c.Request.Context(), `UPDATE sessions SET revoked_at = now() WHERE token_hash = $1`, hashToken(token))
	}
	c.SetCookie("hp_session", "", -1, "/", "", h.production, true)
	c.Status(http.StatusNoContent)
}

func (h *Handler) startSession(c *gin.Context, userID string) error {
	token, err := randomToken()
	if err != nil {
		return err
	}
	_, err = h.db.Exec(c.Request.Context(), `INSERT INTO sessions (id, user_id, token_hash, expires_at, ip_address, user_agent) VALUES ($1, $2, $3, $4, $5, $6)`, newUUID(), userID, hashToken(token), time.Now().Add(sessionDuration), c.ClientIP(), c.GetHeader("User-Agent"))
	if err == nil {
		c.SetCookie("hp_session", token, int(sessionDuration.Seconds()), "/", "", h.production, true)
	}
	return err
}

func (h *Handler) sessionUserID(c *gin.Context) (string, bool) {
	token, err := c.Cookie("hp_session")
	if err != nil || token == "" || h.db == nil {
		return "", false
	}
	var userID string
	err = h.db.QueryRow(c.Request.Context(), `UPDATE sessions SET last_seen_at = now() WHERE token_hash = $1 AND revoked_at IS NULL AND expires_at > now() RETURNING user_id::text`, hashToken(token)).Scan(&userID)
	return userID, err == nil
}

func (h *Handler) userByID(ctx context.Context, userID string) (userResponse, error) {
	var user userResponse
	if err := h.db.QueryRow(ctx, `SELECT id::text, email, display_name FROM users WHERE id = $1 AND status = 'active'`, userID).Scan(&user.ID, &user.Email, &user.DisplayName); err != nil {
		return user, err
	}
	rows, err := h.db.Query(ctx, `SELECT r.slug FROM roles r JOIN user_roles ur ON ur.role_id = r.id WHERE ur.user_id = $1 ORDER BY r.slug`, userID)
	if err != nil {
		return user, err
	}
	defer rows.Close()
	for rows.Next() {
		var role string
		if err := rows.Scan(&role); err != nil {
			return user, err
		}
		user.Roles = append(user.Roles, role)
	}
	return user, rows.Err()
}

func validCredentials(email, password string) bool {
	return emailPattern.MatchString(strings.TrimSpace(email)) && len(password) >= 12
}

func randomToken() (string, error) {
	bytes := make([]byte, 32)
	if _, err := rand.Read(bytes); err != nil {
		return "", err
	}
	return hex.EncodeToString(bytes), nil
}

func hashToken(token string) string {
	digest := sha256.Sum256([]byte(token))
	return hex.EncodeToString(digest[:])
}

func newUUID() string {
	bytes := make([]byte, 16)
	if _, err := rand.Read(bytes); err != nil {
		return "00000000-0000-4000-8000-000000000000"
	}
	bytes[6] = (bytes[6] & 0x0f) | 0x40
	bytes[8] = (bytes[8] & 0x3f) | 0x80
	return hex.EncodeToString(bytes[:4]) + "-" + hex.EncodeToString(bytes[4:6]) + "-" + hex.EncodeToString(bytes[6:8]) + "-" + hex.EncodeToString(bytes[8:10]) + "-" + hex.EncodeToString(bytes[10:])
}

func writeError(c *gin.Context, status int, code, message string) {
	c.JSON(status, gin.H{"error": gin.H{"code": code, "message": message}})
}
