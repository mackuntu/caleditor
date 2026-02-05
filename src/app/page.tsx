"use client";

import { useState, useCallback } from "react";
import { EventInput } from "@fullcalendar/core";
import Calendar from "@/components/Calendar";
import EventModal from "@/components/EventModal";
import FileUpload from "@/components/FileUpload";
import ExportMenu from "@/components/ExportMenu";

export interface CalendarEvent extends EventInput {
  id: string;
  title: string;
  start: Date;
  end: Date;
  description?: string;
  location?: string;
}

export default function Home() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleEventsImported = useCallback((importedEvents: CalendarEvent[]) => {
    setEvents((prev) => [...prev, ...importedEvents]);
  }, []);

  const handleEventClick = useCallback((event: CalendarEvent) => {
    setSelectedEvent(event);
    setIsModalOpen(true);
  }, []);

  const handleEventUpdate = useCallback((updatedEvent: CalendarEvent) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === updatedEvent.id ? updatedEvent : e))
    );
  }, []);

  const handleEventSave = useCallback((savedEvent: CalendarEvent) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === savedEvent.id ? savedEvent : e))
    );
    setIsModalOpen(false);
    setSelectedEvent(null);
  }, []);

  const handleEventDelete = useCallback((eventId: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
    setIsModalOpen(false);
    setSelectedEvent(null);
  }, []);

  const handleModalClose = useCallback(() => {
    setIsModalOpen(false);
    setSelectedEvent(null);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Calendar Editor
            </h1>
            <ExportMenu events={events} />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <FileUpload onEventsImported={handleEventsImported} />

        <div className="mt-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
          <Calendar
            events={events}
            onEventClick={handleEventClick}
            onEventUpdate={handleEventUpdate}
          />
        </div>
      </main>

      {isModalOpen && selectedEvent && (
        <EventModal
          event={selectedEvent}
          onSave={handleEventSave}
          onDelete={handleEventDelete}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}
