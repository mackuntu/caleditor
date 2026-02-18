import { CalendarEvent, EventColor, RecurrenceRule, RecurrenceFrequency } from "@/app/page";

// crypto.randomUUID() requires a secure context (HTTPS/localhost).
// Fall back to crypto.getRandomValues() which works over plain HTTP.
function generateId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // variant 1
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const COLORS: EventColor[] = ["blue", "purple", "red", "yellow", "green", "orange", "cyan", "pink"];
const FREQUENCIES: RecurrenceFrequency[] = ["none", "daily", "weekly", "monthly", "yearly"];

interface CompactEvent {
  t: string;       // title
  s: number;       // start (epoch seconds)
  e: number;       // end (epoch seconds)
  d?: string;      // description
  l?: string;      // location
  c?: number;      // color index
  tz?: string;     // timezone
  rr?: string;     // rruleString
  r?: CompactRecurrence; // recurrence (fallback)
}

interface CompactRecurrence {
  f: number;       // frequency index
  i?: number;      // interval
  n?: number;      // count
  u?: number;      // until (epoch seconds)
  bd?: string[];   // byDay
  bmd?: number[];  // byMonthDay
  bm?: number[];   // byMonth
}

interface CompactPayload {
  v: 1;
  ev: CompactEvent[];
}

// Base64url encoding/decoding using native browser APIs.
// Avoids lz-string which has CJS/ESM interop issues with Turbopack.

function toBase64url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  // Convert bytes to binary string in chunks to avoid stack overflow
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64url(encoded: string): string {
  let base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
  // Add back padding
  while (base64.length % 4) base64 += "=";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function compactRecurrence(r: RecurrenceRule): CompactRecurrence | undefined {
  if (r.frequency === "none") return undefined;
  const cr: CompactRecurrence = { f: FREQUENCIES.indexOf(r.frequency) };
  if (r.interval && r.interval > 1) cr.i = r.interval;
  if (r.count) cr.n = r.count;
  if (r.until) cr.u = Math.floor(r.until.getTime() / 1000);
  if (r.byDay && r.byDay.length > 0) cr.bd = r.byDay;
  if (r.byMonthDay && r.byMonthDay.length > 0) cr.bmd = r.byMonthDay;
  if (r.byMonth && r.byMonth.length > 0) cr.bm = r.byMonth;
  return cr;
}

function expandRecurrence(cr: CompactRecurrence): RecurrenceRule {
  const r: RecurrenceRule = {
    frequency: FREQUENCIES[cr.f] || "none",
  };
  if (cr.i) r.interval = cr.i;
  if (cr.n) r.count = cr.n;
  if (cr.u) r.until = new Date(cr.u * 1000);
  if (cr.bd) r.byDay = cr.bd;
  if (cr.bmd) r.byMonthDay = cr.bmd;
  if (cr.bm) r.byMonth = cr.bm;
  return r;
}

export function serializeEvents(events: CalendarEvent[]): string {
  const compact: CompactEvent[] = events.map((ev) => {
    const ce: CompactEvent = {
      t: ev.title,
      s: Math.floor(ev.start.getTime() / 1000),
      e: Math.floor(ev.end.getTime() / 1000),
    };
    if (ev.description) ce.d = ev.description;
    if (ev.location) ce.l = ev.location;
    if (ev.color) ce.c = COLORS.indexOf(ev.color);
    if (ev.timezone) ce.tz = ev.timezone;
    // Prefer rruleString for round-trip fidelity
    if (ev.rruleString) {
      ce.rr = ev.rruleString;
    } else if (ev.recurrence && ev.recurrence.frequency !== "none") {
      ce.r = compactRecurrence(ev.recurrence);
    }
    return ce;
  });

  const payload: CompactPayload = { v: 1, ev: compact };
  return toBase64url(JSON.stringify(payload));
}

export function deserializeEvents(encoded: string): CalendarEvent[] {
  const json = fromBase64url(encoded);

  const payload: CompactPayload = JSON.parse(json);
  if (payload.v !== 1) throw new Error(`Unsupported share format version: ${payload.v}`);

  return payload.ev.map((ce) => {
    const event: CalendarEvent = {
      id: generateId(),
      title: ce.t,
      start: new Date(ce.s * 1000),
      end: new Date(ce.e * 1000),
    };
    if (ce.d) event.description = ce.d;
    if (ce.l) event.location = ce.l;
    if (ce.c !== undefined && COLORS[ce.c]) event.color = COLORS[ce.c];
    if (ce.tz) event.timezone = ce.tz;
    if (ce.rr) {
      event.rruleString = ce.rr;
      // Parse frequency from rruleString for the recurrence object
      const freqMatch = ce.rr.match(/FREQ=(\w+)/);
      if (freqMatch) {
        const freq = freqMatch[1].toLowerCase() as RecurrenceFrequency;
        event.recurrence = { frequency: FREQUENCIES.includes(freq) ? freq : "none" };
      } else {
        event.recurrence = { frequency: "none" };
      }
    } else if (ce.r) {
      event.recurrence = expandRecurrence(ce.r);
    } else {
      event.recurrence = { frequency: "none" };
    }
    return event;
  });
}

export function buildShareUrl(events: CalendarEvent[]): { url: string; length: number } {
  const encoded = serializeEvents(events);
  const url = window.location.origin + window.location.pathname + "#data=" + encoded;
  return { url, length: url.length };
}

export function parseShareUrl(): CalendarEvent[] | null {
  const hash = window.location.hash;
  if (!hash || !hash.startsWith("#data=")) return null;
  const encoded = hash.slice("#data=".length);
  if (!encoded) return null;
  return deserializeEvents(encoded);
}
