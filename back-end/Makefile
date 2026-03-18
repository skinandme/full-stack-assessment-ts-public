.SILENT: help
.PHONY: default
default: help
.PHONY: help
help: ## Show this help message.
	echo 'usage: make [target] ...'
	echo
	echo 'targets:'
	egrep '^([^_].*)\:\ ##\ (.+)' ${MAKEFILE_LIST} | column -t -c 2 -s ':#'

.PHONY: dev
dev: ## Run the app in development mode
	npm run dev

.PHONY: test
test: ## Run the tests
	npm test

.PHONY: reset-db
reset-db: ## Reset the local db
	npm run reset-db -- --drop-existing

.PHONY: seed-db
seed-db: ## Seed the local db
	npm run seed-db

.PHONY: docker-init
docker-init: ## Build the docker container(s)
	docker compose build

.PHONY: docker-dev
docker-dev: ## Run the project with docker compose
	docker compose up

.PHONY: docker-reset-db
docker-reset-db: ## Reset the database in docker
	docker compose exec app npm run reset-db -- --drop-existing

.PHONY: docker-seed-db
docker-seed-db: ## Seeds the database in docker
	docker compose exec app npm run seed-db

.PHONY: docker-test
docker-test: ## Run the tests in docker
	docker compose run --rm -e DATABASE_URL=postgresql://skinandme:skinandme@db:5432/skinandme_test app npm test
