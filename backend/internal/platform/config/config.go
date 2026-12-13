package config

import "os"

type Config struct {
	AppEnv      string
	Port        string
	DatabaseURL string
}

func Load() Config {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	databaseURL := os.Getenv("DATABASE_URL")
	if databaseURL == "" {
		databaseURL = "postgres://humanprotocol:humanprotocol@127.0.0.1:55432/humanprotocol?sslmode=disable"
	}
	env := os.Getenv("APP_ENV")
	if env == "" {
		env = "development"
	}
	return Config{AppEnv: env, Port: port, DatabaseURL: databaseURL}
}
