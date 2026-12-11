# Event Ticket Booking System

Production-quality **Event Ticket Booking System** backend built with **Node.js (ES Modules)**, **Express 5**, **Supabase PostgreSQL**, **Prisma ORM 7**, **HTTP-only JWT cookie authentication**, **Zod**, **Pino**, **Swagger/OpenAPI**, and **Jest + Supertest** following strict **Test-Driven Development (TDD)**.

## Repository Structure

- `backend/` — Complete Node.js/Express REST API, Prisma schema/migrations/seed, OpenAPI docs, tests, and AI prompt history
- `.gitignore` — Root ignore rules excluding `.env`, `.env.*` (keeping `.env.example`), TLS keys/certs (`*.pem`, `*.key`, `*.crt`, `certs/`), `node_modules/`, `coverage/`, `logs/`, and editor directories (`.vscode/`, `.idea/`)

## Documentation & Quick Start

Full architecture, environment variable reference, all 25 API endpoints, security & concurrency guarantees, testing instructions, and **My AI Usage** documentation are located in **[backend/README.md](./backend/README.md)**.

```powershell
cd backend
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:deploy
npm run prisma:constraints
npm run prisma:seed
npm run dev
```

- **Swagger UI:** `http://localhost:<PORT>/api-docs`
- **OpenAPI JSON:** `http://localhost:<PORT>/api-docs.json`
- **Health Check:** `http://localhost:<PORT>/api/health`
- **Automated Test Suite:** `cd backend && npm run test:coverage` (17 suites, 81 tests passing)
