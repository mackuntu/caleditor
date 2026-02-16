# CalendarEvent Type Contract

All types are defined in `src/app/page.tsx` — import from there, never duplicate.

## Field rules

- `start`/`end` are `Date` objects, never ISO strings
- Optional fields (`description`, `location`) use `undefined`, not `""`
- `color` must be an `EventColor` union value (`"blue" | "purple" | "red" | "yellow" | "green" | "orange" | "cyan" | "pink"`), not hex or CSS color names
- `timezone` is an IANA timezone string (e.g. `"America/New_York"`) or `"UTC"`

## Recurrence

- `RecurrenceRule.frequency` includes `"none"` — always check `frequency !== "none"` before treating an event as recurring
- `rruleString` preserves the original parsed RRULE string for round-trip fidelity; prefer it over rebuilding from `RecurrenceRule` during export
- Clear `rruleString` when the user manually edits recurrence fields (so the rebuilt RRULE takes over)
