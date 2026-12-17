.PHONY: help setup db-up db-down db-logs db-ps db-restart backend-install backend-dev backend-start frontend-install frontend-dev frontend-build install lint

# =========================
# Notebook Project Makefile
# =========================
# Usage:
#   make help
#   make setup
#   make db-up
#   make backend-dev
#   make frontend-dev

BACKEND_DIR := backend
FRONTEND_DIR := frontend
DATABASE_DIR := database

help:
	@echo "Notebook project commands:"
	@echo ""
	@echo "  make setup            - Tao file .env can thiet (neu chua co)"
	@echo "  make install          - Cai dependencies cho backend + frontend"
	@echo ""
	@echo "  make db-up            - Chay MongoDB + PostgreSQL bang Docker Compose"
	@echo "  make db-down          - Dung database containers"
	@echo "  make db-restart       - Restart database containers"
	@echo "  make db-ps            - Xem trang thai database containers"
	@echo "  make db-logs          - Xem logs database"
	@echo ""
	@echo "  make backend-install  - Cai dependencies backend"
	@echo "  make backend-dev      - Chay backend dev (Node --watch, port 3000)"
	@echo "  make backend-start    - Chay backend production mode"
	@echo ""
	@echo "  make frontend-install - Cai dependencies frontend"
	@echo "  make frontend-dev     - Chay frontend Next.js dev (port 3001)"
	@echo "  make frontend-build   - Build frontend Next.js"
	@echo ""
	@echo "Luu y: backend va frontend chay o 2 terminal rieng."

setup:
	@echo "==> Setup env files"
	@if [ ! -f $(DATABASE_DIR)/.env ]; then cp $(DATABASE_DIR)/.env.example $(DATABASE_DIR)/.env && echo "Created $(DATABASE_DIR)/.env"; else echo "Skip: $(DATABASE_DIR)/.env da ton tai"; fi
	@if [ ! -f $(BACKEND_DIR)/.env.development ]; then cp $(BACKEND_DIR)/.env.example $(BACKEND_DIR)/.env.development && echo "Created $(BACKEND_DIR)/.env.development"; else echo "Skip: $(BACKEND_DIR)/.env.development da ton tai"; fi
	@if [ ! -f $(FRONTEND_DIR)/.env.local ]; then cp $(FRONTEND_DIR)/.env.example $(FRONTEND_DIR)/.env.local && echo "Created $(FRONTEND_DIR)/.env.local"; else echo "Skip: $(FRONTEND_DIR)/.env.local da ton tai"; fi
	@echo "Setup xong."

install: backend-install frontend-install

# -------------------------
# Database (Docker Compose)
# -------------------------
db-up:
	cd $(DATABASE_DIR) && docker compose up -d

db-down:
	cd $(DATABASE_DIR) && docker compose down

db-restart:
	cd $(DATABASE_DIR) && docker compose restart

db-ps:
	cd $(DATABASE_DIR) && docker compose ps

db-logs:
	cd $(DATABASE_DIR) && docker compose logs -f

# -------------------------
# Backend (Node/Express)
# -------------------------
backend-install:
	cd $(BACKEND_DIR) && npm install

backend-dev:
	cd $(BACKEND_DIR) && npm run start:dev

backend-start:
	cd $(BACKEND_DIR) && npm run start:pro

# -------------------------
# Frontend (Next.js)
# -------------------------
frontend-install:
	cd $(FRONTEND_DIR) && npm install

frontend-dev:
	cd $(FRONTEND_DIR) && npm run dev

frontend-build:
	cd $(FRONTEND_DIR) && npm run build
