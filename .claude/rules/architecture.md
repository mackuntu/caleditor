# Architecture

Client-only Next.js app. No backend.

- Every component file must use `"use client"` — `layout.tsx` is the only server component
- No API routes, server actions, or `"use server"` directives
- No Node.js APIs (`fs`, `path`, etc.) — use browser File API only (`FileReader`, `Blob`, `URL.createObjectURL`)
- `page.tsx` owns all state; data flows props-down, callbacks-up
- Use `@/*` import alias for all `src/` imports (configured in `tsconfig.json`)
- Generate new IDs with `crypto.randomUUID()`
- `isDirty` must be set to `true` on any event mutation and `false` on save/load
