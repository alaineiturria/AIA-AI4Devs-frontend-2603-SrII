# Frontend Stack — LTI ATS

## Runtime & dependencies

| Concern | Choice | Version |
|---|---|---|
| Framework | React | 18.3 |
| Language | TypeScript | 4.9 (strict mode) |
| Bundler | Create React App (react-scripts) | 5.0 |
| UI components | React Bootstrap | 2.10 |
| CSS framework | Bootstrap | 5.3 |
| Icons | react-bootstrap-icons | 1.11 |
| Routing | React Router DOM | v6 |
| Date picker | react-datepicker | 6.9 |
| HTTP | fetch (components) / axios (services) |  |
| Tests | Jest + React Testing Library | 27 / 13 |

---

## Critical architectural issues

### Dual App files — router is unreachable

`frontend/src/` contains **two entry components**:

| File | Content |
|---|---|
| `App.tsx` | CRA default template — spinning logo, no router |
| `App.js` | Actual app — `BrowserRouter`, all three routes wired |

`index.tsx` imports `App` without extension:
```ts
import App from './App';
```

TypeScript resolves extensions in this order: `.ts → .tsx → .js → .jsx`.  
**`App.tsx` wins. `App.js` is never loaded.** Users see the CRA placeholder, not the application.

**Fix:** delete `App.tsx` and `App.css`, or migrate `App.js` content into `App.tsx` and delete `App.js`.

### Bootstrap CSS loaded in the dead file

```js
// App.js (unreachable)
import 'bootstrap/dist/css/bootstrap.min.css';
```

Because `App.js` is never imported, Bootstrap styles are never applied. React Bootstrap components render without any CSS.

**Fix:** move the Bootstrap import to `index.tsx` or into the surviving `App.tsx`.

### HTTP inconsistency across components

| File | HTTP method | Notes |
|---|---|---|
| `services/candidateService.js` | axios | Exports `uploadCV` and `sendCandidateData` |
| `AddCandidateForm.js` | raw `fetch` | Does **not** use `candidateService.js` — duplicates the POST /candidates call inline |
| `FileUploader.js` | raw `fetch` | Calls `POST /upload` directly |

`candidateService.js` is defined but never called by any component. The service layer is dead code.

**Fix when refactoring:** delete the inline `fetch` calls and wire components to the service functions.

---

## Routing

Defined in `App.js` (must be migrated to `App.tsx`):

```
/                → RecruiterDashboard
/add-candidate   → AddCandidateForm  (imported as `AddCandidate`)
/positions       → Positions
```

No layout shell, no protected routes, no 404 fallback route.

---

## Component inventory

### `RecruiterDashboard.js`
Navigation hub. Two cards with `<Link>` buttons to `/add-candidate` and `/positions`. Renders the LTI logo from `src/assets/lti-logo.png` (must be imported, not referenced from `public/`).

### `AddCandidateForm.js`
The most complex component. Key behaviors:
- Manages a single `candidate` state object that holds scalar fields plus `educations[]` and `workExperiences[]` arrays.
- Education/experience items are added/removed from the arrays via index-based splice — the handler pattern relies on array mutation inside `setCandidate`.
- Dates are stored as JS `Date` objects in state (from `react-datepicker`) and converted to `YYYY-MM-DD` strings only at submit time via `.toISOString().slice(0, 10)`.
- CV upload is **manual**: the user must click "Subir Archivo" inside `FileUploader` before submitting the form. `onChange` fires when a file is selected (passes raw `File`); `onUpload` fires after the upload succeeds (passes `{filePath, fileType}`). The form only sends `cv` data once `onUpload` has fired.
- Calls `POST /candidates` directly with `fetch`, bypassing `candidateService.js`.
- Error handling checks `res.status` manually: 201 → success, 400 → reads `errorData.message`, 500 → generic message.

### `Positions.tsx`
Renders a filterable card list of positions. **All data is hardcoded** in `mockPositions` — the component has no `useEffect`, no API call, and no connection to the backend. Filters (title, date, status, manager) are rendered but have no `onChange` handlers and no filtering logic. This is a UI shell only.

### `FileUploader.js`
Self-contained upload widget. **Two distinct callbacks:**

| Prop | When called | Argument |
|---|---|---|
| `onChange` | On file input change (before upload) | Raw `File` object |
| `onUpload` | After successful `POST /upload` | `{ filePath: string, fileType: string }` |

Both props must be provided. `AddCandidateForm` passes the same handler (`handleCVUpload`) to both, which means the candidate state receives a `File` object first and then gets overwritten with `{filePath, fileType}` when upload completes.

Upload uses raw `fetch`, not axios. No error is surfaced to the user on failure — the `catch` only logs to console.

---

## TypeScript configuration (`tsconfig.json`)

| Option | Value | Effect |
|---|---|---|
| `strict` | `true` | Full strict mode enabled |
| `allowJs` | `true` | `.js` files can be imported from `.tsx` — causes the dual-App resolution issue |
| `target` | `es5` | Compiled output targets ES5 |
| `jsx` | `react-jsx` | No need to import React in scope for JSX |
| `noEmit` | `true` | CRA handles compilation; `tsc` is type-check only |
| `moduleResolution` | `node` | Classic Node resolution order |

Because `allowJs: true`, TypeScript will compile `.js` components without errors even though they have no types. This silently hides type errors in `AddCandidateForm.js`, `FileUploader.js`, and `RecruiterDashboard.js`.

---

## Service layer (`src/services/`)

Only `candidateService.js` exists. It exports two functions that are currently unused:

```js
uploadCV(file)         // POST /upload — multipart
sendCandidateData(data) // POST /candidates — JSON
```

A `positionService` does not exist. Any new API call to `/position/*` requires creating `src/services/positionService.ts`.

---

## Date handling — known pitfall

`react-datepicker` stores `Date | null` in component state. Sending a `Date` object directly to the API fails silently — it serializes as a full ISO string with timezone offset (e.g., `"2024-06-30T22:00:00.000Z"`), which fails the backend's `YYYY-MM-DD` regex validation.

Always convert at submit time:
```ts
date ? date.toISOString().slice(0, 10) : ''
```

The import of the datepicker CSS is required or the calendar renders with no styles:
```ts
import 'react-datepicker/dist/react-datepicker.css';
```

---

## Test setup

- Config: separate `jest.config.js` (not inside `package.json`)
- `npm test` in `frontend/` runs Jest directly via `jest --config jest.config.js`, **not** `react-scripts test`
- This means the CRA Jest transform is bypassed — the jest config must handle TypeScript and CSS imports manually
- Testing Library packages are in `dependencies`, not `devDependencies`
