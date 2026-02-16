# ICS / iCalendar Domain Rules

## RFC 5545 formatting

- Line endings must be `\r\n` (see `lines.join("\r\n")` in exporter)
- Newlines in DESCRIPTION are escaped as `\\n`
- UTC times use `Z` suffix (e.g. `20250101T120000Z`)
- Timezoned times use `DTSTART;TZID=America/New_York:20250101T120000`

## Two RRULE builders

There are two separate RRULE builders — do not confuse them:

1. **`Calendar.tsx` `buildRRuleString`** — for FullCalendar display; includes `DTSTART:` line
2. **`ics-exporter.ts` `buildRRuleString`** — for ICS file output; RRULE only, no DTSTART

## Export fidelity

Prefer `event.rruleString` over rebuilding from `RecurrenceRule` fields. The original string preserves parameters the UI doesn't expose.

## Adding a new timezone

Update all three locations:

1. `TIMEZONES` array in `page.tsx` (UI picker)
2. `TIMEZONE_ALIASES` map in `ics-parser.ts` (import mapping)
3. `VTIMEZONE_DEFS` map in `ics-exporter.ts` (export definition)
