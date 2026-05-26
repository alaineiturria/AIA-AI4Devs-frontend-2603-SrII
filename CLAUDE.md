# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

LTI — a full-stack recruitment management system (ATS). Frontend on port 3000, backend API on port 3010, PostgreSQL via Docker.

## Development Setup

```bash
# 1. Start database
docker-compose up -d

# 2. Backend
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npx ts-node prisma/seed.ts   # seed initial data
npm run dev                  # hot-reload dev server on :3010

# 3. Frontend (separate terminal)
cd frontend
npm install
npm start                    # dev server on :3000
```

## Commands

### Frontend (`/frontend`)
```bash
npm start          # dev server
npm run build      # production build
npm test           # Jest tests
```

### Backend (`/backend`)
```bash
npm run dev              # ts-node-dev with hot reload
npm run build            # tsc → dist/
npm start                # run compiled dist/index.js
npm test                 # Jest + ts-jest
npx prisma generate      # regenerate Prisma Client after schema changes
npx prisma migrate dev   # apply schema migrations
```

### Run a single backend test
```bash
cd backend && npx jest src/path/to/file.test.ts
```

## Architecture

### Backend — Domain-Driven Design

```
backend/src/
├── index.ts                        # Express server, middleware, route mounting
├── domain/models/                  # Entities with persistence methods (save, findOne)
│   ├── Candidate.ts                # Core aggregate root
│   ├── Education.ts / WorkExperience.ts / Resume.ts
│   ├── Application.ts / Position.ts / Interview.ts
│   └── InterviewFlow.ts / InterviewStep.ts / InterviewType.ts
├── application/services/           # Business logic, orchestration, validation
│   ├── candidateService.ts
│   ├── positionService.ts
│   ├── fileUploadService.ts
│   └── validator.ts
└── presentation/controllers/       # HTTP handlers (thin, delegate to services)
    ├── candidateController.ts
    └── positionController.ts
```

**Key pattern**: Domain models own persistence — `Candidate.save()` and `Candidate.findOne()` call Prisma directly. Controllers → Services → Domain Models. Validation lives in `application/services/validator.ts`.

Prisma client is injected into `req.prisma` via middleware in `index.ts`.

### Frontend — React + Router

```
frontend/src/
├── App.tsx                    # Application root (React Router setup)
├── index.tsx                  # Entry point with StrictMode
├── components/
│   ├── RecruiterDashboard.js  # Main dashboard, navigation hub
│   ├── Positions.tsx          # Position listing with filters (mock data)
│   ├── AddCandidateForm.js    # Multi-section candidate form (education + work experience)
│   └── FileUploader.js        # CV upload widget
└── services/
    └── candidateService.js    # API calls: uploadCV, sendCandidateData
```

The frontend has a mix of `.tsx` (TypeScript) and `.js` files; new components should use `.tsx`.

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/candidates` | Create candidate with education, experience, CV |
| GET | `/candidates/:id` | Get candidate by ID |
| PUT | `/candidates/:id` | Update candidate interview stage |
| POST | `/upload` | Upload CV file (multipart/form-data) |
| GET | `/position/:id/candidates` | List candidates for a position |
| GET | `/position/:id/interviewflow` | Get interview flow steps |

Full OpenAPI spec: `backend/api-spec.yaml`. Data model documentation: `backend/ModeloDatos.md`.

### Database

PostgreSQL managed by Prisma. Schema at `backend/prisma/schema.prisma`.

Core entities: `Candidate` → `Application` → `Position` → `InterviewFlow` → `InterviewStep`. A `Candidate` has many `Education`, `WorkExperience`, and `Resume` records. `Interview` records link `Application` + `InterviewStep` + `Employee`.

### Environment Variables

Root `.env` is read by both Docker and the backend:
```
DATABASE_URL="postgresql://LTIdbUser:<password>@localhost:5432/LTIdb"
DB_USER / DB_PASSWORD / DB_NAME / DB_PORT
```

CORS is configured to allow only `http://localhost:3000`.
