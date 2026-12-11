# Event Ticket Booking System

Production-quality **Event Ticket Booking System** backend built with **Node.js (ES Modules)**, **Express 5**, **Supabase PostgreSQL**, **Prisma ORM**, **HTTP-only JWT cookie authentication**, **Zod**, **Pino**, **Swagger/OpenAPI**, and **Jest + Supertest** following strict **Test-Driven Development (TDD)**.

## Documentation & Quick Start

Full setup, architecture, environment configuration, API endpoints, testing instructions, and **My AI Usage** documentation are located in **[backend/README.md](./backend/README.md)**.

```powershell
cd backend
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:deploy
npm run prisma:seed
npm run dev
```

- Interactive Swagger API UI: `http://localhost:<PORT>/api-docs`
- Automated Test Suite: `cd backend && npm test` (17 suites, 80 tests passing)
