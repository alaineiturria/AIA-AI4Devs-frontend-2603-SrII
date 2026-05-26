---
name: frontend
description: >
  Frontend development for the LTI ATS project (React 18 + TypeScript + React Bootstrap 5).
  Auto-invoke when the user mentions: component, page, route, feature, UI, form, API call, service,
  or any task touching frontend/src/.
argument-hint: "[task description]"
---

## Step 1 — Load reference docs

Read these files before writing any code. Each covers a distinct concern:

| File | What it contains |
|---|---|
| `frontend/docs/stack.md` | Known bugs (dual App.tsx/App.js, dead service layer, Bootstrap not loaded), component inventory, TypeScript config quirks |
| `frontend/docs/frontend-guideline.md` | Coding rules: component typing, custom hooks, service layer, Router upgrade path, error boundaries, testing, date pitfalls |
| `backend/api-spec.yaml` | Full API contract — endpoints, request bodies, validation constraints, exact response shapes |

For tasks that produce **visible UI output**, also invoke the `/ui-ux` skill — it contains the project's design system: spacing rules, color/badge map, component patterns, Bootstrap 5 anti-patterns, and a pre-delivery checklist.

## Step 2 — Assess current state

Current source tree:
!`find frontend/src -type f | sort 2>/dev/null`

Before touching any file, check:

- **App.tsx/App.js bug**: if the task involves routing or the app entry point, the dual-file bug must be fixed first — see `frontend/docs/stack.md` §Critical architectural issues.
- **New API call**: locate the endpoint in `backend/api-spec.yaml`. Use the exact request body shape and parse the documented response fields — do not guess.
- **New service function**: add it to `frontend/src/services/` following the axios pattern in `docs/frontend-guideline.md` §Service layer. Never write inline `fetch`/`axios` inside a component.
- **Existing `.js` file**: migrate it to `.tsx` as part of the same change.

## Step 3 — Execute

Apply the rules from `docs/frontend-guideline.md`. Non-negotiable constraints reproduced here for recall:

- All new files: `.tsx`
- Dates to API: `date.toISOString().slice(0, 10)` — the backend rejects anything else
- DatePicker requires: `import 'react-datepicker/dist/react-datepicker.css'`
- Phone (Spanish mobile): `^(6|7|9)\d{8}$`
- API base: `http://localhost:3010` — CORS is locked to `localhost:3000`, no other origin works
- Status values: `'Abierto' | 'Contratado' | 'Cerrado' | 'Borrador'` — exact Spanish strings

## Task

$ARGUMENTS
