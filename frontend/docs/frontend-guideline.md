# Frontend Guideline — LTI ATS

Stack: React 18 · TypeScript 4.9 strict · React Bootstrap 5 · React Router v6 · CRA

---

## 1. Component typing

**Current project pattern (`Positions.tsx`):** `React.FC<Props>` — acceptable since TS 5.1 fixed its issues. Do not refactor existing FC components.

**Preferred for new components:** plain typed function. Handles generics better, no implicit `children`.

```tsx
// preferred
interface Props { positionId: number; onSelect: (id: number) => void }
function PositionCard({ positionId, onSelect }: Props) { ... }

// acceptable (existing pattern — keep consistent within a file)
const PositionCard: React.FC<Props> = ({ positionId, onSelect }) => { ... }
```

**Never mix both in the same file.**

---

## 2. File naming & the App.tsx bug

The project has `App.tsx` (CRA template) and `App.js` (real router). TypeScript resolves `.tsx` before `.js`, so the router in `App.js` is **never loaded**.

**Fix before any feature work:**
1. Copy `App.js` content into `App.tsx`
2. Move `import 'bootstrap/dist/css/bootstrap.min.css'` to `index.tsx`
3. Delete `App.js` and `App.css`

All new files: `.tsx`. When editing a `.js` component, migrate it to `.tsx` in the same change.

---

## 3. Service layer — use it

`candidateService.js` exports `uploadCV` and `sendCandidateData` but **no component calls them**. Components inline their own `fetch`. This creates drift.

Rule: **all API calls live in `src/services/`**. Components import from services, never call `fetch`/`axios` directly.

```ts
// src/services/positionService.ts  (does not exist yet — create it)
import axios from 'axios';

const BASE = 'http://localhost:3010';

export const getCandidates = (positionId: number) =>
  axios.get<PositionCandidate[]>(`${BASE}/position/${positionId}/candidates`).then(r => r.data);

export const getInterviewFlow = (positionId: number) =>
  axios.get<InterviewFlowResponse>(`${BASE}/position/${positionId}/interviewflow`).then(r => r.data);
```

No `try/catch` in services — throw and let the component handle it.

---

## 4. Custom hooks for complex state

`AddCandidateForm.js` manages `educations[]` and `workExperiences[]` with inline array mutation inside the component. Extract repeating array logic into a hook.

```ts
// src/hooks/useFieldArray.ts
function useFieldArray<T>(empty: T) {
  const [items, setItems] = useState<T[]>([]);
  const add    = () => setItems(prev => [...prev, { ...empty }]);
  const remove = (i: number) => setItems(prev => prev.filter((_, idx) => idx !== i));
  const update = (i: number, patch: Partial<T>) =>
    setItems(prev => prev.map((item, idx) => idx === i ? { ...item, ...patch } : item));
  return { items, add, remove, update };
}
```

For new forms with validation consider **react-hook-form** — it avoids controlled re-renders and handles arrays natively.

---

## 5. TypeScript at API boundaries

Use `unknown`, not `any`, at API response boundaries. Narrow with a type guard or cast only after shape validation.

```ts
// discriminated union for async state — avoids boolean flag soup
type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };
```

Position status is a closed set — use a const enum, not a raw string:

```ts
// src/types/position.ts
export type PositionStatus = 'Abierto' | 'Contratado' | 'Cerrado' | 'Borrador';

export const STATUS_BADGE: Record<PositionStatus, string> = {
  Abierto:    'warning',
  Contratado: 'success',
  Cerrado:    'danger',
  Borrador:   'secondary',
};
```

Shared types (used by ≥ 2 files) go in `src/types/`. Single-use types stay in the component file.

---

## 6. React Router v6 — data pattern

The project uses `BrowserRouter` (component router). For new features that need data fetching on navigation, prefer the **data router** (`createBrowserRouter`) — it enables `loader` functions and eliminates `useEffect` for route-level data.

```tsx
// App.tsx — data router (upgrade path)
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { getCandidates } from './services/positionService';

const router = createBrowserRouter([
  { path: '/', element: <RecruiterDashboard /> },
  { path: '/add-candidate', element: <AddCandidateForm /> },
  {
    path: '/positions/:id',
    element: <PositionDetail />,
    loader: ({ params }) => getCandidates(Number(params.id)),
  },
]);

export default function App() { return <RouterProvider router={router} />; }
```

Use `useLoaderData()` in the component instead of `useEffect` + `useState` for initial data.

---

## 7. Error boundaries

The project has no error boundary. Any unhandled render error crashes the entire tree.

Add one at the router level:

```tsx
import { ErrorBoundary } from 'react-error-boundary';

<ErrorBoundary fallback={<p>Algo salió mal. <a href="/">Volver al inicio</a></p>}>
  <RouterProvider router={router} />
</ErrorBoundary>
```

`react-error-boundary` is not installed — add it or write a class-based one.

---

## 8. Date handling — two rules

1. `react-datepicker` stores `Date | null`. **Never** send a `Date` to the API — it serializes with timezone offset and fails backend validation (`YYYY-MM-DD` regex).
   ```ts
   const toApi = (d: Date | null) => d ? d.toISOString().slice(0, 10) : '';
   ```

2. Always import the datepicker CSS or the calendar renders unstyled:
   ```ts
   import 'react-datepicker/dist/react-datepicker.css';
   ```

---

## 9. Testing

Query priority (highest confidence → lowest):
```
getByRole > getByLabelText > getByPlaceholderText > getByText > getByTestId
```

Use `userEvent` (not `fireEvent`) for all interactions — it simulates real browser events including focus, keyboard, and pointer sequences.

```ts
import userEvent from '@testing-library/user-event';

it('submits form with valid data', async () => {
  const user = userEvent.setup();
  render(<AddCandidateForm />);
  await user.type(screen.getByLabelText(/nombre/i), 'María');
  await user.click(screen.getByRole('button', { name: /enviar/i }));
  expect(screen.getByText(/candidato añadido/i)).toBeInTheDocument();
});
```

**What to test:** user-visible outcomes (text appears, button enables, error shown).  
**What not to test:** internal state, prop drilling, CSS classes, implementation details.

One behavior per test. Do not assert on snapshots for components that change frequently.

---

## 10. React Bootstrap rules

- Never write raw `<div className="row">` — always `<Row>`.
- Spacing: use Bootstrap utility classes (`mt-5`, `mb-4`, `shadow-sm`, `shadow p-4`) — do not write inline styles for spacing.
- Icons: import individually from `react-bootstrap-icons`, never as a wildcard.
  ```ts
  import { Trash, PencilSquare } from 'react-bootstrap-icons';
  ```
- `<Alert>` for user feedback, never `alert()` or console.error.
- `<Spinner animation="border" size="sm" />` for loading states inside buttons.

---

## Quick reference — project constraints

| Rule | Reason |
|---|---|
| `http://localhost:3010` hardcoded as API base | CORS locked to `localhost:3000`; no env config exists yet |
| Phone format: `^(6|7|9)\d{8}$` | Spanish mobile — backend validation rejects other formats |
| Dates: `YYYY-MM-DD` string to API | Backend regex validation; JS Date objects fail it |
| CV upload: two-step (POST /upload → POST /candidates) | FileUploader handles step 1; `onUpload` callback gives `{filePath, fileType}` for step 2 |
| `Positions.tsx` has mock data | Not connected to API — needs `useEffect` + `getCandidates()` |
| `candidateService.js` unused | Wire it up instead of writing new inline fetch calls |
