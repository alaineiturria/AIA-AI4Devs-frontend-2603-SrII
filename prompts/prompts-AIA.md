# AIA Prompts — LTI ATS Frontend Session

## Entorno

| Campo | Valor |
|---|---|
| IDE | Visual Studio Code |
| Asistente | Claude Code (CLI + extensión VS Code) |
| Modelo | claude-sonnet-4-6 |
| Fecha | 2026-05-26 |
| Proyecto | AIA-AI4Devs-frontend-2603-SrII |

---

## Prompts de la sesión

1. ¿Cuál es el stack tecnológico del front?

2. /init

3. Create a new skill for frontend development, using the best practices and modern guidelines that follow this project.

4. Create a new skill for frontend development, using the best practices and modern guidelines that follow this project. Look first for updates at Claude documentation.

5. Attribute 'allowed-tools' is not supported by VS Code agents. Supported: argument-hint, compatibility, context, description, disable-model-invocation, license, metadata, name, user-invocable.

6. Remove from the skill all information that is obvious for the model; instead add all relevant information to take the model from junior to expert.

7. Create new file backend/docs/stack.md.

9. Actualiza el api-spec.yaml respecto al código.

10. Create a new file at frontend/docs/stack.md.

11. Create new file at docs/frontend-guideline.md, with a guideline for frontend developers adapted to this stack. Less is more, be schematic, omit all basic information that all models know, add essentials to improve Claude model performance. You can search for the newest proposals on the web.

12. Update the frontend skill, reference documentation instead of writing it inline; look for good practices for frontend skills in Claude and adapt to this project.

13. Create a new skill to improve simple task definitions into improved and actionable tasks. Look for references on the web.

14. Create a new agent that combines both skills: given a simple frontend task, improves it with refine-task and then uses the frontend skill to develop.

---

## Sesión — Kanban de Posición (2026-05-26)

15. @"frontend-dev (agent)" c:\...\temp\position-interface-task.md — crea el spec en temp en formato .md
    → El archivo estaba vacío; se releyó con .NET IO. El agente frontend-dev generó `temp/position-kanban-spec.md` con: user story, 12 criterios de aceptación, 5 subtareas ordenadas, integración API, edge cases y definition of done. Librería drag-and-drop recomendada: `@hello-pangea/dnd`. Bug crítico identificado: `App.tsx` ocultando `App.js`.

16. Sí.
    → Implementación completa del Kanban. Archivos creados: `types/position.ts`, `services/positionService.ts`, `components/PositionKanban.tsx`. Modificados: `App.tsx` (nueva ruta `/positions/:id`), `index.tsx` (Bootstrap CSS), `Positions.tsx` (botón "Ver proceso"). Eliminados: `App.js`, `App.css`. Instalados: `@hello-pangea/dnd`, `axios`.

17. ¿Puedes mejorar un poco la interfaz de la puntuación? Está un poco sosa.
    → Se añadió el componente `ScoreDisplay` con estrellas visuales (`StarFill`/`Star` de react-bootstrap-icons) y badge de número. Primera versión: colores fijos por rango de puntuación (verde/naranja/rojo).

18. ¿Puedes cambiar el color de las estrellas en función del número de estrellas?
    → Primera iteración: cada estrella con su propio color (degradado rojo→verde por posición).

19. Todas del mismo color pero en función del número de estrellas.
    → Versión final: todas las estrellas llenas del mismo color, determinado por la puntuación redondeada. Mapa `SCORE_COLORS`: 1→rojo, 2→naranja, 3→amarillo, 4→verde azulado, 5→verde. El número también adopta ese color.
