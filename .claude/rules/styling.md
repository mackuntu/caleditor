# Styling

Dark theme. All color values are hardcoded hex — do **not** use Tailwind color utilities like `bg-gray-900`.

## Palette

| Role        | Hex       | Usage example                |
|-------------|-----------|------------------------------|
| Background  | `#1a1a1a` | Page background              |
| Surface     | `#1e1e1e` | Calendar cells, view harness |
| Elevated    | `#2a2a2a` | Buttons, today highlight     |
| Header      | `#252525` | Toolbar, column headers      |
| Border      | `#333`    | Grid lines, dividers         |
| Border-alt  | `#444`    | Button borders               |
| Text        | `#e5e5e5` | Primary text                 |
| Text-muted  | `#999`    | Secondary text, labels       |
| Accent      | `#6b9eff` | Today highlight text         |

Use inline hex via Tailwind arbitrary values: `bg-[#2a2a2a]`, `text-[#e5e5e5]`, etc.

## Event colors

8 event colors applied via `.fc-event-{color}` CSS classes defined in `globals.css`:
`blue`, `purple`, `red`, `yellow`, `green`, `orange`, `cyan`, `pink`.

FullCalendar theming lives in `globals.css` CSS variables (e.g. `--fc-border-color`), not inline styles.

## Adding a new event color

1. Add the value to the `EventColor` union type in `page.tsx`
2. Add an entry to the `EVENT_COLORS` array in `EventModal.tsx`
3. Add a mapping in `COLOR_TO_CATEGORY` in `ics-exporter.ts`
4. Add a mapping in `CATEGORY_COLOR_MAP` in `ics-parser.ts`
5. Add `.fc-event-{name}` CSS class in `globals.css`
