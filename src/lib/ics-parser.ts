import ICAL from "ical.js";
import { CalendarEvent } from "@/app/page";

export function parseICSFile(icsContent: string): CalendarEvent[] {
  const events: CalendarEvent[] = [];

  try {
    const jcalData = ICAL.parse(icsContent);
    const comp = new ICAL.Component(jcalData);
    const vevents = comp.getAllSubcomponents("vevent");

    for (const vevent of vevents) {
      const event = new ICAL.Event(vevent);

      const calendarEvent: CalendarEvent = {
        id: event.uid || crypto.randomUUID(),
        title: event.summary || "Untitled Event",
        start: event.startDate.toJSDate(),
        end: event.endDate.toJSDate(),
        description: event.description || undefined,
        location: event.location || undefined,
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
