import ICAL from "ical.js";
import { CalendarEvent, EventColor, RecurrenceRule, RecurrenceFrequency, TimezoneId } from "@/app/page";

const COLORS: EventColor[] = ["blue", "purple", "red", "yellow", "green", "orange", "cyan", "pink"];

// Map Outlook categories to our colors
const CATEGORY_COLOR_MAP: Record<string, EventColor> = {
  "red category": "red",
  "orange category": "orange",
  "yellow category": "yellow",
  "green category": "green",
  "blue category": "blue",
  "purple category": "purple",
  "red": "red",
  "orange": "orange",
  "yellow": "yellow",
  "green": "green",
  "blue": "blue",
  "purple": "purple",
  "pink": "pink",
  "cyan": "cyan",
};

// Map common timezone aliases to IANA identifiers
const TIMEZONE_ALIASES: Record<string, TimezoneId> = {
  "Pacific Standard Time": "America/Los_Angeles",
  "Pacific Daylight Time": "America/Los_Angeles",
  "PST": "America/Los_Angeles",
  "PDT": "America/Los_Angeles",
  "Mountain Standard Time": "America/Denver",
  "Mountain Daylight Time": "America/Denver",
  "MST": "America/Denver",
  "MDT": "America/Denver",
  "Central Standard Time": "America/Chicago",
  "Central Daylight Time": "America/Chicago",
  "CST": "America/Chicago",
  "CDT": "America/Chicago",
  "Eastern Standard Time": "America/New_York",
  "Eastern Daylight Time": "America/New_York",
  "EST": "America/New_York",
  "EDT": "America/New_York",
  "Greenwich Mean Time": "Europe/London",
  "GMT": "Europe/London",
  "BST": "Europe/London",
  "British Summer Time": "Europe/London",
  "Central European Time": "Europe/Berlin",
  "Central European Summer Time": "Europe/Berlin",
  "CET": "Europe/Berlin",
  "CEST": "Europe/Berlin",
  "W. Europe Standard Time": "Europe/Berlin",
  "Romance Standard Time": "Europe/Paris",
  "Japan Standard Time": "Asia/Tokyo",
  "JST": "Asia/Tokyo",
  "China Standard Time": "Asia/Shanghai",
  "India Standard Time": "Asia/Kolkata",
  "IST": "Asia/Kolkata",
  "AUS Eastern Standard Time": "Australia/Sydney",
  "AEST": "Australia/Sydney",
  "AEDT": "Australia/Sydney",
};

function normalizeTimezone(tzid: string | null | undefined): TimezoneId | undefined {
  if (!tzid) return undefined;

  // Check if it's already a valid IANA timezone
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tzid });
    return tzid;
  } catch {
    // Not a valid IANA timezone, try aliases
  }

  // Check aliases
  const normalized = TIMEZONE_ALIASES[tzid];
  if (normalized) return normalized;

  // Try case-insensitive match
  const lowerTzid = tzid.toLowerCase();
  for (const [alias, iana] of Object.entries(TIMEZONE_ALIASES)) {
    if (alias.toLowerCase() === lowerTzid) {
      return iana;
    }
  }

  return undefined;
}

function getColorFromCategories(categories: string | null): EventColor | undefined {
  if (!categories) return undefined;

  const lowerCategories = categories.toLowerCase();
  for (const [key, color] of Object.entries(CATEGORY_COLOR_MAP)) {
    if (lowerCategories.includes(key)) {
      return color;
    }
  }
  return undefined;
}

function getRandomColor(): EventColor {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}

function parseRRule(rruleString: string): RecurrenceRule | undefined {
  if (!rruleString) return undefined;

  const rule: RecurrenceRule = { frequency: "none" };
  const parts = rruleString.split(";");

  for (const part of parts) {
    const [key, value] = part.split("=");
    if (!key || !value) continue;

    switch (key.toUpperCase()) {
      case "FREQ":
        const freq = value.toLowerCase() as RecurrenceFrequency;
        if (["daily", "weekly", "monthly", "yearly"].includes(freq)) {
          rule.frequency = freq;
        }
        break;
      case "INTERVAL":
        rule.interval = parseInt(value, 10);
        break;
      case "COUNT":
        rule.count = parseInt(value, 10);
        break;
      case "UNTIL":
        try {
          const year = parseInt(value.substring(0, 4), 10);
          const month = parseInt(value.substring(4, 6), 10) - 1;
          const day = parseInt(value.substring(6, 8), 10);
          if (value.length > 8) {
            const hour = parseInt(value.substring(9, 11), 10);
            const minute = parseInt(value.substring(11, 13), 10);
            const second = parseInt(value.substring(13, 15), 10);
            rule.until = new Date(Date.UTC(year, month, day, hour, minute, second));
          } else {
            rule.until = new Date(year, month, day);
          }
        } catch {
          // Ignore invalid date
        }
        break;
      case "BYDAY":
        rule.byDay = value.split(",").map(d => d.toUpperCase());
        break;
      case "BYMONTHDAY":
        rule.byMonthDay = value.split(",").map(d => parseInt(d, 10));
        break;
      case "BYMONTH":
        rule.byMonth = value.split(",").map(m => parseInt(m, 10));
        break;
    }
  }

  return rule.frequency !== "none" ? rule : undefined;
}

function parseICALDateTime(icalTime: ICAL.Time, tzid?: string): { date: Date; timezone?: TimezoneId } {
  // If the time is in UTC (has Z suffix or zone is UTC)
  if (icalTime.zone?.tzid === "UTC" || icalTime.isDate === false && icalTime.toString().endsWith("Z")) {
    return { date: icalTime.toJSDate(), timezone: "UTC" };
  }

  // Get timezone from the time object or parameter
  const timezone = normalizeTimezone(icalTime.zone?.tzid || tzid);

  // Convert to JS Date (ical.js handles timezone conversion)
  const date = icalTime.toJSDate();

  return { date, timezone };
}

export function parseICSFile(icsContent: string): CalendarEvent[] {
  const events: CalendarEvent[] = [];

  try {
    const jcalData = ICAL.parse(icsContent);
    const comp = new ICAL.Component(jcalData);
    const vevents = comp.getAllSubcomponents("vevent");

    // Get timezones defined in the calendar
    const vtimezones = comp.getAllSubcomponents("vtimezone");
    const timezoneMap: Record<string, string> = {};
    for (const vtz of vtimezones) {
      const tzid = vtz.getFirstPropertyValue("tzid");
      if (tzid) {
        timezoneMap[String(tzid)] = String(tzid);
      }
    }

    for (const vevent of vevents) {
      const event = new ICAL.Event(vevent);

      // Try to get categories for color
      const categoriesProp = vevent.getFirstPropertyValue("categories");
      const categories = categoriesProp ? String(categoriesProp) : null;
      const colorFromCategory = getColorFromCategories(categories);

      // Get recurrence rule
      const rruleProp = vevent.getFirstPropertyValue("rrule");
      let rruleString: string | undefined;
      let recurrence: RecurrenceRule | undefined;

      if (rruleProp) {
        if (typeof rruleProp === "string") {
          rruleString = rruleProp;
        } else if (rruleProp && typeof rruleProp === "object") {
          rruleString = rruleProp.toString();
        }
        if (rruleString) {
          recurrence = parseRRule(rruleString);
        }
      }

      // Get timezone from DTSTART property
      const dtstartProp = vevent.getFirstProperty("dtstart");
      const tzidParam = dtstartProp?.getParameter("tzid");
      const tzid = tzidParam ? String(tzidParam) : undefined;

      // Parse start and end times with timezone
      const { date: startDate, timezone } = parseICALDateTime(event.startDate, tzid);
      const { date: endDate } = parseICALDateTime(event.endDate, tzid);

      const calendarEvent: CalendarEvent = {
        id: event.uid || crypto.randomUUID(),
        title: event.summary || "Untitled Event",
        start: startDate,
        end: endDate,
        description: event.description || undefined,
        location: event.location || undefined,
        color: colorFromCategory || getRandomColor(),
        recurrence,
        rruleString,
        timezone: timezone,
      };

      events.push(calendarEvent);
    }
  } catch (error) {
    console.error("Error parsing ICS file:", error);
    throw new Error("Failed to parse ICS file. Please check the file format.");
  }

  return events;
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsText(file);
  });
}
