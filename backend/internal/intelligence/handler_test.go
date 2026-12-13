package intelligence

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestReadyWithoutDatabaseReturnsUnavailable(t *testing.T) {
	gin.SetMode(gin.TestMode)
	handler := NewHandler(nil)
	router := gin.New()
	router.Use(func(c *gin.Context) { c.Set("request_id", "test-request"); c.Next() })
	router.GET("/readyz", handler.Ready)
	req := httptest.NewRequest(http.MethodGet, "/readyz", nil)
	res := httptest.NewRecorder()
	router.ServeHTTP(res, req)
	if res.Code != http.StatusServiceUnavailable {
		t.Fatalf("status = %d, want %d", res.Code, http.StatusServiceUnavailable)
	}
}

func TestContentWithoutDatabaseReturnsUnavailable(t *testing.T) {
	gin.SetMode(gin.TestMode)
	handler := NewHandler(nil)
	router := gin.New()
	router.Use(func(c *gin.Context) { c.Set("request_id", "test-request"); c.Next() })
	router.GET("/api/v1/content", handler.ListPublished)
	req := httptest.NewRequest(http.MethodGet, "/api/v1/content", nil)
	res := httptest.NewRecorder()
	router.ServeHTTP(res, req)
	if res.Code != http.StatusServiceUnavailable {
		t.Fatalf("status = %d, want %d", res.Code, http.StatusServiceUnavailable)
	}
}
