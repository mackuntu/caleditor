# Component Patterns

## Modals

- Render conditionally: `{condition && <Modal />}`, not via a visibility prop
- Escape key and click-outside must close the modal
- New events start with `title: ""` — if the modal is closed without saving, remove the event from state

## FullCalendar integration

Required plugins (all four must be registered):
`dayGridPlugin`, `timeGridPlugin`, `interactionPlugin`, `rrulePlugin`

- Apply color via `classNames: ["fc-event-{color}"]`, **not** the FullCalendar `color` prop
- Use `extendedProps.originalId` to look up the source `CalendarEvent` after FullCalendar transforms the event object (e.g. in click/drop/resize handlers)
- Recurring events are passed as `{ rrule: string, duration: {...} }` — FullCalendar's rrule plugin generates occurrences
