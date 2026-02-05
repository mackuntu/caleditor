"use client";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { EventClickArg, EventDropArg } from "@fullcalendar/core";
import { EventResizeDoneArg } from "@fullcalendar/interaction";
import { CalendarEvent } from "@/app/page";

interface CalendarProps {
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
  onEventUpdate: (event: CalendarEvent) => void;
}

export default function Calendar({ events, onEventClick, onEventUpdate }: CalendarProps) {
  const handleEventClick = (info: EventClickArg) => {
    const event = events.find((e) => e.id === info.event.id);
    if (event) {
      onEventClick(event);
    }
  };

  const handleEventDrop = (info: EventDropArg) => {
    const event = events.find((e) => e.id === info.event.id);
    if (event && info.event.start && info.event.end) {
      onEventUpdate({
        ...event,
        start: info.event.start,
        end: info.event.end,
      });
    }
  };

  const handleEventResize = (info: EventResizeDoneArg) => {
    const event = events.find((e) => e.id === info.event.id);
    if (event && info.event.start && info.event.end) {
      onEventUpdate({
        ...event,
        start: info.event.start,
        end: info.event.end,
      });
    }
  };

  return (
    <FullCalendar
      plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
      initialView="timeGridWeek"
      headerToolbar={{
        left: "prev,next today",
        center: "title",
        right: "dayGridMonth,timeGridWeek,timeGridDay",
      }}
      events={events.map((e) => ({
        id: e.id,
        title: e.title,
        start: e.start,
        end: e.end,
        extendedProps: {
          description: e.description,
          location: e.location,
        },
      }))}
      editable={true}
      eventResizableFromStart={true}
      eventDurationEditable={true}
      slotDuration="00:30:00"
      snapDuration="00:30:00"
      slotMinTime="06:00:00"
      slotMaxTime="22:00:00"
      allDaySlot={true}
      nowIndicator={true}
      height="auto"
      eventClick={handleEventClick}
      eventDrop={handleEventDrop}
      eventResize={handleEventResize}
    />
  );
}
