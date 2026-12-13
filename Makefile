.PHONY: bootstrap db-up migrate dev lint test build check

bootstrap:
	pnpm install

db-up:
	docker compose up -d postgres

migrate:
	powershell -NoProfile -ExecutionPolicy Bypass -File scripts/migrate.ps1

dev:
	@echo "Run 'go run ./backend/cmd/server' and 'pnpm --dir apps/web dev' in separate terminals."

lint:
	gofmt -d backend/cmd
	pnpm --dir apps/web check

test:
	cd backend && go test ./...

build:
	cd backend && go build ./...
	pnpm --dir apps/web build

check: lint test build
