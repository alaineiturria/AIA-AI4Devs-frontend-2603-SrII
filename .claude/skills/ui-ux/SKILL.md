---
name: ui-ux
description: >
  UI/UX consistency guard for the LTI ATS project (React Bootstrap 5 + Bootstrap 5.3).
  Auto-invoke when the user mentions: layout, styles, design, look and feel, visual, colors,
  spacing, badge, card, button, form, feedback, modal, responsive, or any task that produces
  visible UI output in frontend/src/.
argument-hint: "[component or task description]"
---

## Step 1 — Load design reference

Read these files before producing any markup or styles:

| File | What it contains |
|---|---|
| `frontend/src/components/RecruiterDashboard.js` | Base layout pattern: `Container mt-5`, logo centrado, `Card shadow p-4`, botones `variant="primary"` |
| `frontend/src/components/Positions.tsx` | Card list pattern: `shadow-sm`, status badges, action button pair `primary`/`secondary`, grid `Col md={4}` |
| `frontend/src/components/AddCandidateForm.js` | Form pattern: `Form.Group`, `form-control shadow-sm`, `Alert` feedback, `DatePicker`, `Trash` icon, botones `danger` para eliminar |
| `frontend/docs/frontend-guideline.md` | Reglas de componentes, hooks, servicio — §10 React Bootstrap rules es la más relevante aquí |

---

## Step 2 — Design system del proyecto

### Paleta de colores (Bootstrap 5 variants — no custom CSS)

| Uso | Variant / clase | Cuándo |
|---|---|---|
| Acción principal | `variant="primary"` / `btn-primary` | Submit, navegación, CTA principal |
| Acción secundaria | `variant="secondary"` | Editar, cancelar, acción alternativa |
| Eliminar / error | `variant="danger"` / `alert-danger` | Borrar item, mensaje de error |
| Éxito | `variant="success"` / `alert-success` | Confirmación, candidato contratado |
| Advertencia / abierto | `variant="warning"` / `bg-warning` | Estado Abierto, alertas no críticas |
| Neutro / borrador | `variant="secondary"` / `bg-secondary` | Estado Borrador, elementos inactivos |
| Cerrado | `bg-danger` | Estado Cerrado |

**Status badges — mapa canónico (no inventar colores nuevos):**

```tsx
const STATUS_BADGE: Record<PositionStatus, string> = {
  Abierto:    'warning',
  Contratado: 'success',
  Cerrado:    'danger',
  Borrador:   'secondary',
};
// uso: <span className={`badge bg-${STATUS_BADGE[status]} text-white`}>
```

### Espaciado

Usar **exclusivamente** utilidades Bootstrap. No escribir `margin`/`padding` inline.

| Contexto | Clase |
|---|---|
| Separación de página desde top | `mt-5` |
| Título de página desde top | `mb-4` |
| Card interna (contenido) | `p-4` |
| Card en lista | sin padding extra (el `Card.Body` lo provee) |
| Entre grupos de formulario | espacio automático de `Form.Group` + `mt-2` / `mt-4` para secciones |
| Entre botones | `me-2` (Bootstrap 5 — no `mr-2`, que es v4) |
| Alertas después de formulario | `mt-3` |

### Tipografía

- Títulos de página: `<h1>` o `<h2>` con `text-center mb-4`
- Subtítulos de card: `<h5 className="mb-4">`
- Etiquetas de campo: `<Form.Label>` — siempre presente, nunca omitir por accesibilidad
- Texto auxiliar: `<Card.Text>` con `<strong>` para labels inline

### Sombras y superficie

| Elemento | Clase |
|---|---|
| Card principal (full-page form) | `shadow p-4` |
| Card en lista / grid | `shadow-sm` |
| Input / Form.Control | `shadow-sm` en el control individual |
| Sin sombra extra | Modal, Alert — Bootstrap los gestiona |

### Grid y layout

```tsx
// Patrón de página — SIEMPRE
<Container className="mt-5">
  <h2 className="text-center mb-4">Título</h2>
  {/* contenido */}
</Container>

// Grid de cards — columnas de 4 (3 por fila en md)
<Row>
  {items.map((item, i) => (
    <Col md={4} key={i} className="mb-4">
      <Card className="shadow-sm">...</Card>
    </Col>
  ))}
</Row>

// Formulario de dos columnas
<Row>
  <Col md={6}>{ /* campo izquierdo */ }</Col>
  <Col md={6}>{ /* campo derecho */ }</Col>
</Row>
```

**Reglas absolutas de layout:**
- Nunca `<div className="row">` — siempre `<Row>`
- Nunca `<div className="col-*">` — siempre `<Col>`
- Nunca `<div className="container">` — siempre `<Container>`

---

## Step 3 — Patrones de componentes

### Botones

```tsx
// Acción principal única
<Button type="submit" variant="primary" className="w-100 shadow-sm mt-5">Enviar</Button>

// Par de acciones en card (ver proceso / editar)
<div className="d-flex justify-content-between mt-3">
  <Button variant="primary">Ver proceso</Button>
  <Button variant="secondary">Editar</Button>
</div>

// Eliminar item en lista dinámica
<Button variant="danger" onClick={() => remove(index)} className="mt-2">
  <Trash /> Eliminar
</Button>

// Spinner en botón durante carga
<Button variant="primary" disabled={loading}>
  {loading ? <Spinner animation="border" size="sm" className="me-2" /> : null}
  {loading ? 'Enviando...' : 'Enviar'}
</Button>
```

### Feedback al usuario

```tsx
// Error — SIEMPRE Alert, nunca alert() nativo
{error && <Alert variant="danger" className="mt-3">{error}</Alert>}

// Éxito
{successMessage && <Alert variant="success" className="mt-3">{successMessage}</Alert>}

// Loading en botón — ver patrón Spinner arriba
// Nunca console.error() como sustituto de feedback visible
```

### Formularios

```tsx
// Campo estándar
<Form.Group controlId="fieldId" className="mb-3">
  <Form.Label>Etiqueta</Form.Label>
  <Form.Control
    type="text"
    name="fieldName"
    value={value}
    onChange={handleChange}
    className="shadow-sm"
  />
  <Form.Text className="text-muted">Texto de ayuda si es necesario</Form.Text>
</Form.Group>

// Select
<Form.Select className="shadow-sm">
  <option value="">Seleccionar...</option>
  {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
</Form.Select>

// DatePicker — siempre con estas clases y el import CSS
import 'react-datepicker/dist/react-datepicker.css';
<DatePicker
  selected={date}
  onChange={setDate}
  dateFormat="yyyy-MM-dd"
  placeholderText="YYYY-MM-DD"
  className="form-control shadow-sm"
/>
```

### Listas dinámicas (educación, experiencia)

```tsx
// Botón añadir
<Button variant="primary" size="sm" onClick={add} className="mb-3">
  + Añadir {sectionLabel}
</Button>

// Item con botón eliminar al final
{items.map((item, i) => (
  <Card key={i} className="shadow-sm mb-3 p-3">
    {/* campos del item */}
    <Button variant="danger" size="sm" onClick={() => remove(i)} className="mt-2">
      <Trash /> Eliminar
    </Button>
  </Card>
))}
```

### Badges de estado

```tsx
import { Badge } from 'react-bootstrap';
// Variante recomendada (Bootstrap Badge component)
<Badge bg={STATUS_BADGE[position.status]}>{position.status}</Badge>

// Variante existente (mantener consistencia si editas Positions.tsx)
<span className={`badge bg-${STATUS_BADGE[position.status]} text-white`}>
  {position.status}
</span>
```

### Iconos

```tsx
// Solo importar lo que se usa — nunca wildcard
import { Trash, PencilSquare, Search, PersonPlus, Briefcase } from 'react-bootstrap-icons';

// Uso inline en botón
<Button variant="danger"><Trash /> Eliminar</Button>

// Icono con texto separado para accesibilidad
<Button variant="primary" aria-label="Editar posición">
  <PencilSquare aria-hidden="true" /> Editar
</Button>
```

---

## Step 4 — Accesibilidad mínima obligatoria

- Todo `<Form.Control>` tiene un `<Form.Label>` con `controlId` o `htmlFor` vinculado
- Botones con solo icono llevan `aria-label`
- Imágenes llevan `alt` descriptivo (`alt="LTI Logo"`, no `alt=""` salvo decorativas puras)
- `<Alert>` usa `role="alert"` implícito de Bootstrap — no agregar `aria-live` manualmente
- Contraste: usar variantes Bootstrap estándar — `text-white` sobre `bg-warning` para legibilidad

---

## Step 5 — Anti-patrones prohibidos

| Prohibido | Usar en su lugar |
|---|---|
| `style={{ marginTop: '20px' }}` | `className="mt-4"` |
| `alert('mensaje')` | `<Alert variant="danger">` |
| `console.error(msg)` como feedback | `setError(msg)` + `<Alert>` |
| `<div className="row">` | `<Row>` |
| Colores hex custom en className | Variantes Bootstrap (`primary`, `danger`, etc.) |
| `import * as Icons from 'react-bootstrap-icons'` | Imports individuales |
| `btn-block` (clase Bootstrap 4) | `w-100` (Bootstrap 5) |
| `mr-2`, `ml-2` (Bootstrap 4) | `me-2`, `ms-2` (Bootstrap 5) |
| `text-left`, `text-right` (Bootstrap 4) | `text-start`, `text-end` (Bootstrap 5) |
| Inline `fetch`/`axios` en componente | Función en `src/services/` |

---

## Step 6 — Pre-entrega checklist

Antes de dar por terminado cualquier componente visual, verificar:

- [ ] Layout envuelto en `<Container className="mt-5">`
- [ ] Título con `text-center mb-4`
- [ ] Cards usan `shadow p-4` (formulario) o `shadow-sm` (lista)
- [ ] Todos los inputs tienen `shadow-sm` y su `Form.Label`
- [ ] Acciones de error usan `<Alert variant="danger">`
- [ ] Acciones de éxito usan `<Alert variant="success">`
- [ ] Botón de submit tiene `Spinner` cuando está cargando
- [ ] Status badges usan `STATUS_BADGE` — sin colores hardcodeados
- [ ] Grid con `<Row>` / `<Col>`, sin divs con clases Bootstrap
- [ ] Clases Bootstrap 5 (no v4): `me-`, `ms-`, `w-100`, `text-start`
- [ ] Iconos importados individualmente de `react-bootstrap-icons`
- [ ] `DatePicker` lleva su CSS import
- [ ] Textos de UI en español (Añadir, Eliminar, Enviar, Cancelar, Buscar...)

---

## Task

$ARGUMENTS
