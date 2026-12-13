package main

import (
	"log/slog"
	"os"

	"github.com/gin-gonic/gin"
	"github.com/the-human-protocol/backend/internal/intelligence"
	"github.com/the-human-protocol/backend/internal/platform/config"
	"github.com/the-human-protocol/backend/internal/platform/database"
	"github.com/the-human-protocol/backend/internal/platform/httpx"
)

func main() {
	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stdout, nil)))
	cfg := config.Load()
	db := database.Open(cfg.DatabaseURL)
	if db != nil {
		defer db.Close()
	}
	contentHandler := intelligence.NewHandler(db)

	router := gin.New()
	router.Use(httpx.RequestLogger(), gin.Recovery())
	if err := router.SetTrustedProxies(nil); err != nil {
		slog.Error("configure trusted proxies", "error", err)
		os.Exit(1)
	}
	router.GET("/healthz", httpx.Health)
	router.GET("/readyz", contentHandler.Ready)
	router.GET("/api/v1/dashboard", contentHandler.Dashboard)
	router.GET("/api/v1/content", contentHandler.ListPublished)
	router.GET("/api/v1/anomalies", contentHandler.ListAnomalies)
	router.GET("/api/v1/anomalies/:slug", contentHandler.GetAnomaly)
	if cfg.AppEnv != "production" {
		router.POST("/api/v1/admin/anomalies", contentHandler.CreateDraftAnomaly)
		router.POST("/api/v1/admin/anomalies/:slug/review", contentHandler.ReviewAnomaly)
		router.POST("/api/v1/admin/anomalies/:slug/publish", contentHandler.PublishAnomaly)
	}

	slog.Info("api server listening", "port", cfg.Port)
	if err := router.Run(":" + cfg.Port); err != nil {
		slog.Error("api server stopped", "error", err)
		os.Exit(1)
	}
}
