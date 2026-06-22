.PHONY: help install run build lint test audit check clean

help:
	@echo "GoodVibez frontend — available targets:"
	@echo ""
	@echo "  make install   npm ci"
	@echo "  make run       npm run dev"
	@echo "  make build     npm run build"
	@echo "  make lint      npm run lint"
	@echo "  make test      alias for lint (no test suite yet)"
	@echo "  make audit     npm audit"
	@echo "  make check     lint + audit"
	@echo "  make clean     Remove Next.js build/cache artifacts"
	@echo ""
	@echo "Prerequisites: Node 20+"
	@echo "Env setup: cp .env.demo.local.example .env.local (manual; not overwritten)"

install:
	npm ci

run:
	npm run dev

build:
	npm run build

lint:
	npm run lint

test: lint

audit:
	npm audit --audit-level=moderate

check: lint audit

clean:
	rm -rf .next out coverage .vercel
	rm -f *.tsbuildinfo npm-debug.log* yarn-debug.log* yarn-error.log*
