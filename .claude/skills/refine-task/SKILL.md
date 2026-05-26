---
name: refine-task
description: >
  Transforms a vague or one-line task description into a structured, actionable specification:
  user story, acceptance criteria, ordered technical subtasks, edge cases, and definition of done.
  Auto-invoke when the user says: refine, define task, write a ticket, spec, improve this task,
  or when the input looks like a single-line feature request without acceptance criteria.
argument-hint: "[brief task or feature description]"
---

## Step 1 — Load project context

Read these files to ground the output in this codebase:

| File | Purpose |
|---|---|
| `CLAUDE.md` | Stack, ports, commands, architecture overview |
| `frontend/docs/stack.md` | Known bugs, component inventory, file type rules |
| `docs/frontend-guideline.md` | Coding rules for frontend tasks |
| `backend/docs/stack.md` | API architecture, known issues, validation rules |
| `backend/api-spec.yaml` | Endpoints, request/response shapes — cite affected endpoints |

Only read the files relevant to the task domain (frontend, backend, or both).

## Step 2 — Analyse the input

From `$ARGUMENTS`, extract:

- **Who** is the actor (recruiter, candidate, system)?
- **What** is the desired outcome?
- **Why** does it matter (business value)?
- **Where** in the codebase does this land (component, service, route, model)?
- **What is currently broken or missing** (cross-reference `frontend/docs/stack.md` and `backend/docs/stack.md`)?

Apply **INVEST** as a quality gate before writing the output:
- **I**ndependent — can it ship alone?
- **N**egotiable — is scope flexible?
- **V**aluable — does it deliver user value?
- **E**stimable — is it small enough to size?
- **S**mall — fits in one sprint? If not, split it.
- **T**estable — can acceptance criteria be verified?

If the task is too large, split it into child tasks and output each one separately.

## Step 3 — Output the refined task

Produce the following structure. Be specific: name actual files, components, endpoints, and field names from the codebase. Never use placeholders like `<component>` or `<endpoint>`.

---

### 🎯 Task: [concise imperative title — verb + noun, max 60 chars]

**User story**
As a [actor], I want [capability], so that [business outcome].

**Context**
- Current state: [what exists today — cite files and line numbers if relevant]
- Gap: [what is missing or broken]
- Affected files: [list real paths]

**Acceptance criteria**
- [ ] [Given/When/Then or declarative condition — must be verifiable by a human tester]
- [ ] [Each criterion tests one thing]
- [ ] [Cover the happy path, one error path, and one edge case minimum]

**Technical subtasks** *(ordered)*
1. [Specific action — file to create/edit, function to write, endpoint to call]
2. [Next action — include migration steps if touching `.js` files that need `.tsx` conversion]
3. [Testing step — what to render/assert in RTL]

**Out of scope**
- [Explicit boundary — prevents scope creep]

**Definition of done**
- [ ] TypeScript compiles with no errors (`tsc --noEmit`)
- [ ] All acceptance criteria verified manually in browser at `localhost:3000`
- [ ] New files are `.tsx`, edited `.js` files migrated to `.tsx`
- [ ] No inline `fetch`/`axios` — API calls in `frontend/src/services/`
- [ ] [Any task-specific DoD item]

---

## Rules for output quality

- **No vague verbs**: not "handle", "manage", "update" — use "render", "call", "validate", "redirect", "display", "disable"
- **Acceptance criteria are falsifiable**: a tester can say pass/fail without reading the code
- **Subtasks reference real artefacts**: `frontend/src/components/Positions.tsx`, `POST /candidates`, `useFieldArray` hook — not abstractions
- **One subtask = one file or one function**: if a subtask touches two unrelated files, split it
- **Flag blockers**: if the task depends on the App.tsx/App.js bug being fixed first, state it explicitly as subtask 1
