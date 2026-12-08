.DEFAULT_GOAL := help
CLASP ?= npx --yes @google/clasp

.PHONY: help install env dev test build preview check config-check clasp-login clasp-push release

help:
	@grep -E '^[a-z][a-z-]*:' $(MAKEFILE_LIST) | cut -d: -f1 | sed 's/^/  make /'

node_modules: package.json package-lock.json
	npm install
	@touch node_modules

install: node_modules

.env.local:
	cp .env.example .env.local
	@echo "สร้าง .env.local แล้ว ใส่ VITE_APPS_SCRIPT_URL ถ้าต้องการลองส่งจริง"

env: .env.local

dev: node_modules .env.local
	npm run dev

test: node_modules
	npm test

build: node_modules
	npm run build

preview: build
	npm run preview

check: test build

config-check: .env.local
	@url=$$(grep -E '^VITE_APPS_SCRIPT_URL=' .env.local | cut -d= -f2-); \
	test -n "$$url" || { echo "ยังไม่ได้ใส่ VITE_APPS_SCRIPT_URL ใน .env.local"; exit 1; }; \
	curl -sSL "$$url?action=config" | head -c 400; echo

clasp-login:
	$(CLASP) login

clasp-push:
	cd apps-script && $(CLASP) push

release:
	@bash scripts/release.sh check "$(VERSION)"
	$(MAKE) check
	@bash scripts/release.sh tag "$(VERSION)"
