import ICAL from "ical.js";
import { CalendarEvent } from "@/app/page";

function formatDateToICAL(date: Date): ICAL.Time {
  return ICAL.Time.fromJSDate(date, false);
}

export function exportToICS(events: CalendarEvent[]): string {
  const cal = new ICAL.Component(["vcalendar", [], []]);

  cal.updatePropertyWithValue("prodid", "-//Calendar Editor//EN");
  cal.updatePropertyWithValue("version", "2.0");
  cal.updatePropertyWithValue("calscale", "GREGORIAN");
  cal.updatePropertyWithValue("method", "PUBLISH");

  for (const event of events) {
    const vevent = new ICAL.Component("vevent");

    vevent.updatePropertyWithValue("uid", event.id);
    vevent.updatePropertyWithValue("summary", event.title);
    vevent.updatePropertyWithValue("dtstart", formatDateToICAL(new Date(event.start)));
    vevent.updatePropertyWithValue("dtend", formatDateToICAL(new Date(event.end)));
    vevent.updatePropertyWithValue("dtstamp", formatDateToICAL(new Date()));

    if (event.description) {
      vevent.updatePropertyWithValue("description", event.description);
    }

    if (event.location) {
      vevent.updatePropertyWithValue("location", event.location);
    }

    cal.addSubcomponent(vevent);
  }

  return cal.toString();
}

export function exportToOutlook(events: CalendarEvent[]): string {
  const cal = new ICAL.Component(["vcalendar", [], []]);

  cal.updatePropertyWithValue("prodid", "-//Calendar Editor//Outlook Compatible//EN");
  cal.updatePropertyWithValue("version", "2.0");
  cal.updatePropertyWithValue("calscale", "GREGORIAN");
  cal.updatePropertyWithValue("method", "PUBLISH");
  cal.updatePropertyWithValue("x-wr-calname", "Exported Calendar");

  // Add VTIMEZONE for better Outlook compatibility
  const vtimezone = new ICAL.Component("vtimezone");
  vtimezone.updatePropertyWithValue("tzid", "UTC");

  const standard = new ICAL.Component("standard");
  standard.updatePropertyWithValue("dtstart", "19700101T000000");
  standard.updatePropertyWithValue("tzoffsetfrom", "+0000");
  standard.updatePropertyWithValue("tzoffsetto", "+0000");
  vtimezone.addSubcomponent(standard);

  cal.addSubcomponent(vtimezone);

  for (const event of events) {
    const vevent = new ICAL.Component("vevent");

    vevent.updatePropertyWithValue("uid", event.id);
    vevent.updatePropertyWithValue("summary", event.title);
    vevent.updatePropertyWithValue("dtstart", formatDateToICAL(new Date(event.start)));
    vevent.updatePropertyWithValue("dtend", formatDateToICAL(new Date(event.end)));
    vevent.updatePropertyWithValue("dtstamp", formatDateToICAL(new Date()));
    vevent.updatePropertyWithValue("created", formatDateToICAL(new Date()));
    vevent.updatePropertyWithValue("last-modified", formatDateToICAL(new Date()));
    vevent.updatePropertyWithValue("sequence", 0);
    vevent.updatePropertyWithValue("status", "CONFIRMED");
    vevent.updatePropertyWithValue("transp", "OPAQUE");

    if (event.description) {
      vevent.updatePropertyWithValue("description", event.description);
    }

    if (event.location) {
      vevent.updatePropertyWithValue("location", event.location);
    }

    cal.addSubcomponent(vevent);
  }

  return cal.toString();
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
