import ICAL from "ical.js";
import { CalendarEvent, EventColor, RecurrenceRule, TimezoneId } from "@/app/page";

// Map our colors to Outlook category names
const COLOR_TO_CATEGORY: Record<EventColor, string> = {
  blue: "Blue category",
  purple: "Purple category",
  red: "Red category",
  yellow: "Yellow category",
  green: "Green category",
  orange: "Orange category",
  cyan: "Blue category",
  pink: "Purple category",
};

// VTIMEZONE definitions for common timezones
const VTIMEZONE_DEFS: Record<string, string> = {
  "America/Los_Angeles": `BEGIN:VTIMEZONE
TZID:America/Los_Angeles
X-LIC-LOCATION:America/Los_Angeles
BEGIN:DAYLIGHT
TZOFFSETFROM:-0800
TZOFFSETTO:-0700
TZNAME:PDT
DTSTART:19700308T020000
RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU
END:DAYLIGHT
BEGIN:STANDARD
TZOFFSETFROM:-0700
TZOFFSETTO:-0800
TZNAME:PST
DTSTART:19701101T020000
RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU
END:STANDARD
END:VTIMEZONE`,
  "America/New_York": `BEGIN:VTIMEZONE
TZID:America/New_York
X-LIC-LOCATION:America/New_York
BEGIN:DAYLIGHT
TZOFFSETFROM:-0500
TZOFFSETTO:-0400
TZNAME:EDT
DTSTART:19700308T020000
RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU
END:DAYLIGHT
BEGIN:STANDARD
TZOFFSETFROM:-0400
TZOFFSETTO:-0500
TZNAME:EST
DTSTART:19701101T020000
RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU
END:STANDARD
END:VTIMEZONE`,
  "America/Chicago": `BEGIN:VTIMEZONE
TZID:America/Chicago
X-LIC-LOCATION:America/Chicago
BEGIN:DAYLIGHT
TZOFFSETFROM:-0600
TZOFFSETTO:-0500
TZNAME:CDT
DTSTART:19700308T020000
RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU
END:DAYLIGHT
BEGIN:STANDARD
TZOFFSETFROM:-0500
TZOFFSETTO:-0600
TZNAME:CST
DTSTART:19701101T020000
RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU
END:STANDARD
END:VTIMEZONE`,
  "America/Denver": `BEGIN:VTIMEZONE
TZID:America/Denver
X-LIC-LOCATION:America/Denver
BEGIN:DAYLIGHT
TZOFFSETFROM:-0700
TZOFFSETTO:-0600
TZNAME:MDT
DTSTART:19700308T020000
RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU
END:DAYLIGHT
BEGIN:STANDARD
TZOFFSETFROM:-0600
TZOFFSETTO:-0700
TZNAME:MST
DTSTART:19701101T020000
RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU
END:STANDARD
END:VTIMEZONE`,
  "Europe/London": `BEGIN:VTIMEZONE
TZID:Europe/London
X-LIC-LOCATION:Europe/London
BEGIN:DAYLIGHT
TZOFFSETFROM:+0000
TZOFFSETTO:+0100
TZNAME:BST
DTSTART:19700329T010000
RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU
END:DAYLIGHT
BEGIN:STANDARD
TZOFFSETFROM:+0100
TZOFFSETTO:+0000
TZNAME:GMT
DTSTART:19701025T020000
RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU
END:STANDARD
END:VTIMEZONE`,
  "Europe/Berlin": `BEGIN:VTIMEZONE
TZID:Europe/Berlin
X-LIC-LOCATION:Europe/Berlin
BEGIN:DAYLIGHT
TZOFFSETFROM:+0100
TZOFFSETTO:+0200
TZNAME:CEST
DTSTART:19700329T020000
RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU
END:DAYLIGHT
BEGIN:STANDARD
TZOFFSETFROM:+0200
TZOFFSETTO:+0100
TZNAME:CET
DTSTART:19701025T030000
RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU
END:STANDARD
END:VTIMEZONE`,
  "Europe/Paris": `BEGIN:VTIMEZONE
TZID:Europe/Paris
X-LIC-LOCATION:Europe/Paris
BEGIN:DAYLIGHT
TZOFFSETFROM:+0100
TZOFFSETTO:+0200
TZNAME:CEST
DTSTART:19700329T020000
RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU
END:DAYLIGHT
BEGIN:STANDARD
TZOFFSETFROM:+0200
TZOFFSETTO:+0100
TZNAME:CET
DTSTART:19701025T030000
RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU
END:STANDARD
END:VTIMEZONE`,
  "Asia/Tokyo": `BEGIN:VTIMEZONE
TZID:Asia/Tokyo
X-LIC-LOCATION:Asia/Tokyo
BEGIN:STANDARD
TZOFFSETFROM:+0900
TZOFFSETTO:+0900
TZNAME:JST
DTSTART:19700101T000000
END:STANDARD
END:VTIMEZONE`,
  "UTC": `BEGIN:VTIMEZONE
TZID:UTC
BEGIN:STANDARD
TZOFFSETFROM:+0000
TZOFFSETTO:+0000
TZNAME:UTC
DTSTART:19700101T000000
END:STANDARD
END:VTIMEZONE`,
};

function formatDateTimeWithTimezone(date: Date, timezone?: TimezoneId): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  if (timezone === "UTC") {
    // Convert to UTC and format with Z suffix
    const utcDate = new Date(date.toISOString());
    const uyear = utcDate.getUTCFullYear();
    const umonth = String(utcDate.getUTCMonth() + 1).padStart(2, "0");
    const uday = String(utcDate.getUTCDate()).padStart(2, "0");
    const uhours = String(utcDate.getUTCHours()).padStart(2, "0");
    const uminutes = String(utcDate.getUTCMinutes()).padStart(2, "0");
    const useconds = String(utcDate.getUTCSeconds()).padStart(2, "0");
    return `${uyear}${umonth}${uday}T${uhours}${uminutes}${useconds}Z`;
  }

  return `${year}${month}${day}T${hours}${minutes}${seconds}`;
}

function formatDateToICAL(date: Date): ICAL.Time {
  return ICAL.Time.fromJSDate(date, false);
}

function formatDateForRRule(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
  const seconds = String(date.getUTCSeconds()).padStart(2, "0");
  return `${year}${month}${day}T${hours}${minutes}${seconds}Z`;
}

function buildRRuleString(recurrence: RecurrenceRule): string {
  if (!recurrence || recurrence.frequency === "none") return "";

  const parts: string[] = [];
  parts.push(`FREQ=${recurrence.frequency.toUpperCase()}`);

  if (recurrence.interval && recurrence.interval > 1) {
    parts.push(`INTERVAL=${recurrence.interval}`);
  }

  if (recurrence.count) {
    parts.push(`COUNT=${recurrence.count}`);
  }

  if (recurrence.until) {
    parts.push(`UNTIL=${formatDateForRRule(recurrence.until)}`);
  }

  if (recurrence.byDay && recurrence.byDay.length > 0) {
    parts.push(`BYDAY=${recurrence.byDay.join(",")}`);
  }

  if (recurrence.byMonthDay && recurrence.byMonthDay.length > 0) {
    parts.push(`BYMONTHDAY=${recurrence.byMonthDay.join(",")}`);
  }

  if (recurrence.byMonth && recurrence.byMonth.length > 0) {
    parts.push(`BYMONTH=${recurrence.byMonth.join(",")}`);
  }

  return parts.join(";");
}

function addRRuleToEvent(vevent: ICAL.Component, event: CalendarEvent): void {
  if (event.rruleString) {
    const rruleParts = event.rruleString.split(";").reduce((acc, part) => {
      const [key, value] = part.split("=");
      if (key && value) {
        acc[key.toLowerCase()] = value;
      }
      return acc;
    }, {} as Record<string, string>);

    const recur = new ICAL.Recur(rruleParts);
    vevent.updatePropertyWithValue("rrule", recur);
  } else if (event.recurrence && event.recurrence.frequency !== "none") {
    const rruleString = buildRRuleString(event.recurrence);
    if (rruleString) {
      const rruleParts = rruleString.split(";").reduce((acc, part) => {
        const [key, value] = part.split("=");
        if (key && value) {
          acc[key.toLowerCase()] = value;
        }
        return acc;
      }, {} as Record<string, string>);

      const recur = new ICAL.Recur(rruleParts);
      vevent.updatePropertyWithValue("rrule", recur);
    }
  }
}

function collectTimezones(events: CalendarEvent[]): Set<string> {
  const timezones = new Set<string>();
  for (const event of events) {
    if (event.timezone && event.timezone !== "UTC" && VTIMEZONE_DEFS[event.timezone]) {
      timezones.add(event.timezone);
    }
  }
  return timezones;
}

export function exportToICS(events: CalendarEvent[]): string {
  const lines: string[] = [];

  lines.push("BEGIN:VCALENDAR");
  lines.push("VERSION:2.0");
  lines.push("PRODID:-//Calendar Editor//EN");
  lines.push("CALSCALE:GREGORIAN");
  lines.push("METHOD:PUBLISH");

  // Add VTIMEZONE components for all timezones used
  const timezones = collectTimezones(events);
  for (const tz of timezones) {
    if (VTIMEZONE_DEFS[tz]) {
      lines.push(VTIMEZONE_DEFS[tz]);
    }
  }

  for (const event of events) {
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${event.id}`);
    lines.push(`SUMMARY:${event.title}`);

    // Format dates with timezone
    const startStr = formatDateTimeWithTimezone(new Date(event.start), event.timezone);
    const endStr = formatDateTimeWithTimezone(new Date(event.end), event.timezone);

    if (event.timezone && event.timezone !== "UTC") {
      lines.push(`DTSTART;TZID=${event.timezone}:${startStr}`);
      lines.push(`DTEND;TZID=${event.timezone}:${endStr}`);
    } else if (event.timezone === "UTC") {
      lines.push(`DTSTART:${startStr}`);
      lines.push(`DTEND:${endStr}`);
    } else {
      // No timezone specified, use local time
      lines.push(`DTSTART:${startStr}`);
      lines.push(`DTEND:${endStr}`);
    }

    lines.push(`DTSTAMP:${formatDateTimeWithTimezone(new Date(), "UTC")}`);

    if (event.description) {
      lines.push(`DESCRIPTION:${event.description.replace(/\n/g, "\\n")}`);
    }

    if (event.location) {
      lines.push(`LOCATION:${event.location}`);
    }

    if (event.color) {
      lines.push(`CATEGORIES:${COLOR_TO_CATEGORY[event.color]}`);
    }

    // Add recurrence rule
    if (event.rruleString) {
      lines.push(`RRULE:${event.rruleString}`);
    } else if (event.recurrence && event.recurrence.frequency !== "none") {
      const rrule = buildRRuleString(event.recurrence);
      if (rrule) {
        lines.push(`RRULE:${rrule}`);
      }
    }

    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");

  return lines.join("\r\n");
}

export function exportToOutlook(events: CalendarEvent[]): string {
  const lines: string[] = [];

  lines.push("BEGIN:VCALENDAR");
  lines.push("VERSION:2.0");
  lines.push("PRODID:-//Calendar Editor//Outlook Compatible//EN");
  lines.push("CALSCALE:GREGORIAN");
  lines.push("METHOD:PUBLISH");
  lines.push("X-WR-CALNAME:Exported Calendar");

  // Add VTIMEZONE components for all timezones used
  const timezones = collectTimezones(events);
  for (const tz of timezones) {
    if (VTIMEZONE_DEFS[tz]) {
      lines.push(VTIMEZONE_DEFS[tz]);
    }
  }

  for (const event of events) {
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${event.id}`);
    lines.push(`SUMMARY:${event.title}`);

    // Format dates with timezone
    const startStr = formatDateTimeWithTimezone(new Date(event.start), event.timezone);
    const endStr = formatDateTimeWithTimezone(new Date(event.end), event.timezone);

    if (event.timezone && event.timezone !== "UTC") {
      lines.push(`DTSTART;TZID=${event.timezone}:${startStr}`);
      lines.push(`DTEND;TZID=${event.timezone}:${endStr}`);
    } else if (event.timezone === "UTC") {
      lines.push(`DTSTART:${startStr}`);
      lines.push(`DTEND:${endStr}`);
    } else {
      lines.push(`DTSTART:${startStr}`);
      lines.push(`DTEND:${endStr}`);
    }

    const now = formatDateTimeWithTimezone(new Date(), "UTC");
    lines.push(`DTSTAMP:${now}`);
    lines.push(`CREATED:${now}`);
    lines.push(`LAST-MODIFIED:${now}`);
    lines.push("SEQUENCE:0");
    lines.push("STATUS:CONFIRMED");
    lines.push("TRANSP:OPAQUE");

    if (event.description) {
      lines.push(`DESCRIPTION:${event.description.replace(/\n/g, "\\n")}`);
    }

    if (event.location) {
      lines.push(`LOCATION:${event.location}`);
    }

    if (event.color) {
      lines.push(`CATEGORIES:${COLOR_TO_CATEGORY[event.color]}`);
    }

    // Add recurrence rule
    if (event.rruleString) {
      lines.push(`RRULE:${event.rruleString}`);
    } else if (event.recurrence && event.recurrence.frequency !== "none") {
      const rrule = buildRRuleString(event.recurrence);
      if (rrule) {
        lines.push(`RRULE:${rrule}`);
      }
    }

    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");

  return lines.join("\r\n");
}

export function downloadFile(content: string, filename: string): void {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
