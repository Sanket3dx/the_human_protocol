package main

import (
	"log/slog"
	"net/http"
	"os"

	"github.com/gin-gonic/gin"
	"github.com/the-human-protocol/backend/internal/auth"
	"github.com/the-human-protocol/backend/internal/community"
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
	authHandler := auth.NewHandler(db, cfg.AppEnv == "production")
	communityHandler := community.NewHandler(db, authHandler)

	router := gin.New()
	router.Use(httpx.RequestLogger(), gin.Recovery())
	if cfg.AppEnv != "production" {
		router.Use(func(c *gin.Context) {
			origin := c.GetHeader("Origin")
			if origin == "http://localhost:4321" || origin == "http://127.0.0.1:4321" {
				c.Header("Access-Control-Allow-Origin", origin)
				c.Header("Access-Control-Allow-Credentials", "true")
				c.Header("Vary", "Origin")
			} else if origin == "" {
				c.Header("Access-Control-Allow-Origin", "*")
			}
			c.Header("Access-Control-Allow-Headers", "Content-Type, Accept")
			c.Header("Access-Control-Allow-Methods", "GET, OPTIONS, POST")
			if c.Request.Method == http.MethodOptions {
				c.AbortWithStatus(http.StatusNoContent)
				return
			}
			c.Next()
		})
	}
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
	router.POST("/api/v1/auth/register", authHandler.Register)
	router.POST("/api/v1/auth/login", authHandler.Login)
	router.GET("/api/v1/auth/me", authHandler.Me)
	router.PATCH("/api/v1/auth/me", authHandler.UpdateMe)
	router.POST("/api/v1/auth/logout", authHandler.Logout)
	router.GET("/api/v1/community/threads", communityHandler.ListThreads)
	router.GET("/api/v1/community/threads/:id/posts", communityHandler.ListPosts)
	router.POST("/api/v1/community/threads", communityHandler.CreateThread)
	router.POST("/api/v1/community/threads/:id/posts", communityHandler.CreatePost)
	router.POST("/api/v1/community/reports", communityHandler.CreateReport)
	router.POST("/api/v1/community/reactions", communityHandler.ToggleReaction)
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
