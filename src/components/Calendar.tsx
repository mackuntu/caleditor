"use client";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import rrulePlugin from "@fullcalendar/rrule";
import { EventClickArg, EventDropArg, DateSelectArg } from "@fullcalendar/core";
import { EventResizeDoneArg } from "@fullcalendar/interaction";
import { CalendarEvent, RecurrenceRule, TIMEZONES } from "@/app/page";

interface CalendarProps {
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
  onEventUpdate: (event: CalendarEvent) => void;
  onDateSelect: (start: Date, end: Date, allDay: boolean) => void;
}

function buildRRuleString(recurrence: RecurrenceRule, dtstart: Date): string {
  const parts: string[] = [];

  // Add DTSTART
  const year = dtstart.getFullYear();
  const month = String(dtstart.getMonth() + 1).padStart(2, "0");
  const day = String(dtstart.getDate()).padStart(2, "0");
  const hours = String(dtstart.getHours()).padStart(2, "0");
  const minutes = String(dtstart.getMinutes()).padStart(2, "0");
  const seconds = String(dtstart.getSeconds()).padStart(2, "0");
  parts.push(`DTSTART:${year}${month}${day}T${hours}${minutes}${seconds}`);

  // Add RRULE
  const rruleParts: string[] = [];
  rruleParts.push(`FREQ=${recurrence.frequency.toUpperCase()}`);

  if (recurrence.interval && recurrence.interval > 1) {
    rruleParts.push(`INTERVAL=${recurrence.interval}`);
  }

  if (recurrence.count) {
    rruleParts.push(`COUNT=${recurrence.count}`);
  }

  if (recurrence.until) {
    const u = recurrence.until;
    const uyear = u.getFullYear();
    const umonth = String(u.getMonth() + 1).padStart(2, "0");
    const uday = String(u.getDate()).padStart(2, "0");
    rruleParts.push(`UNTIL=${uyear}${umonth}${uday}T235959Z`);
  }

  if (recurrence.byDay && recurrence.byDay.length > 0) {
    rruleParts.push(`BYDAY=${recurrence.byDay.join(",")}`);
  }

  if (recurrence.byMonthDay && recurrence.byMonthDay.length > 0) {
    rruleParts.push(`BYMONTHDAY=${recurrence.byMonthDay.join(",")}`);
  }

  if (recurrence.byMonth && recurrence.byMonth.length > 0) {
    rruleParts.push(`BYMONTH=${recurrence.byMonth.join(",")}`);
  }

  parts.push(`RRULE:${rruleParts.join(";")}`);

  return parts.join("\n");
}

// Get local timezone abbreviation for the time axis
function getLocalTimezoneAbbr(): string {
  const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const tz = TIMEZONES.find(t => t.value === localTz);
  if (tz) {
    return tz.abbr.split("/")[0];
  }
  // Fallback: extract from timezone name
  const parts = localTz.split("/");
  return parts[parts.length - 1].substring(0, 3).toUpperCase();
}

export default function Calendar({ events, onEventClick, onEventUpdate, onDateSelect }: CalendarProps) {
  const localTimezoneAbbr = getLocalTimezoneAbbr();

  const handleDateSelect = (info: DateSelectArg) => {
    onDateSelect(info.start, info.end, info.allDay);
  };

  const handleEventClick = (info: EventClickArg) => {
    const eventId = info.event.extendedProps.originalId || info.event.id;
    const event = events.find((e) => e.id === eventId);
    if (event) {
      onEventClick(event);
    }
  };

  const handleEventDrop = (info: EventDropArg) => {
    const eventId = info.event.extendedProps.originalId || info.event.id;
    const event = events.find((e) => e.id === eventId);
    if (event && info.event.start && info.event.end) {
      onEventUpdate({
        ...event,
        start: info.event.start,
        end: info.event.end,
      });
    }
  };

  const handleEventResize = (info: EventResizeDoneArg) => {
    const eventId = info.event.extendedProps.originalId || info.event.id;
    const event = events.find((e) => e.id === eventId);
    if (event && info.event.start && info.event.end) {
      onEventUpdate({
        ...event,
        start: info.event.start,
        end: info.event.end,
      });
    }
  };

  // Convert events to FullCalendar format with rrule support
  const fcEvents = events.map((e) => {
    const hasRecurrence = e.recurrence && e.recurrence.frequency !== "none";
    const startDate = new Date(e.start);
    const endDate = new Date(e.end);
    const duration = endDate.getTime() - startDate.getTime();
    const durationMs = duration;
    const durationHours = Math.floor(durationMs / (1000 * 60 * 60));
    const durationMinutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));

    if (hasRecurrence && e.recurrence) {
      // Use rrule for recurring events
      let rruleStr: string;

      if (e.rruleString) {
        // Use original rrule string if available
        const year = startDate.getFullYear();
        const month = String(startDate.getMonth() + 1).padStart(2, "0");
        const day = String(startDate.getDate()).padStart(2, "0");
        const hours = String(startDate.getHours()).padStart(2, "0");
        const minutes = String(startDate.getMinutes()).padStart(2, "0");
        const seconds = String(startDate.getSeconds()).padStart(2, "0");
        rruleStr = `DTSTART:${year}${month}${day}T${hours}${minutes}${seconds}\nRRULE:${e.rruleString}`;
      } else {
        rruleStr = buildRRuleString(e.recurrence, startDate);
      }

      return {
        id: e.id,
        title: e.title,
        rrule: rruleStr,
        duration: {
          hours: durationHours,
          minutes: durationMinutes,
        },
        classNames: e.color ? [`fc-event-${e.color}`] : [],
        extendedProps: {
          description: e.description,
          location: e.location,
          color: e.color,
          originalId: e.id,
          isRecurring: true,
        },
      };
    } else {
      // Non-recurring event
      return {
        id: e.id,
        title: e.title,
        start: e.start,
        end: e.end,
        classNames: e.color ? [`fc-event-${e.color}`] : [],
        extendedProps: {
          description: e.description,
          location: e.location,
          color: e.color,
          originalId: e.id,
          isRecurring: false,
        },
      };
    }
  });

  return (
    <div className="calendar-wrapper">
      <div className="calendar-tz-label">{localTimezoneAbbr}</div>
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, rrulePlugin]}
        initialView="timeGridWeek"
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,timeGridWeek,timeGridDay",
        }}
        events={fcEvents}
        selectable={true}
        selectMirror={true}
        select={handleDateSelect}
        editable={true}
        eventResizableFromStart={true}
        eventDurationEditable={true}
        slotDuration="00:30:00"
        snapDuration="00:30:00"
        slotMinTime="05:00:00"
        slotMaxTime="23:00:00"
        allDaySlot={true}
        nowIndicator={true}
        height="auto"
        eventClick={handleEventClick}
        eventDrop={handleEventDrop}
        eventResize={handleEventResize}
      />
    </div>
  );
}
