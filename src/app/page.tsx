"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { EventInput } from "@fullcalendar/core";
import Calendar from "@/components/Calendar";
import EventModal from "@/components/EventModal";
import FileUpload from "@/components/FileUpload";
import ExportMenu from "@/components/ExportMenu";
import ShareButton from "@/components/ShareButton";
import UnsavedChangesDialog from "@/components/UnsavedChangesDialog";
import { exportToICS, downloadFile } from "@/lib/ics-exporter";
import { deserializeEvents } from "@/lib/url-sharing";

export type EventColor = "blue" | "purple" | "red" | "yellow" | "green" | "orange" | "cyan" | "pink";

export type RecurrenceFrequency = "none" | "daily" | "weekly" | "monthly" | "yearly";

export interface RecurrenceRule {
  frequency: RecurrenceFrequency;
  interval?: number;
  count?: number;
  until?: Date;
  byDay?: string[]; // MO, TU, WE, TH, FR, SA, SU
  byMonthDay?: number[];
  byMonth?: number[];
}

// Common timezone identifiers
export const TIMEZONES = [
  { value: "America/Los_Angeles", label: "Pacific Time (PT)", abbr: "PST/PDT" },
  { value: "America/Denver", label: "Mountain Time (MT)", abbr: "MST/MDT" },
  { value: "America/Chicago", label: "Central Time (CT)", abbr: "CST/CDT" },
  { value: "America/New_York", label: "Eastern Time (ET)", abbr: "EST/EDT" },
  { value: "Europe/London", label: "London (GMT/BST)", abbr: "GMT/BST" },
  { value: "Europe/Berlin", label: "Berlin (CET)", abbr: "CET/CEST" },
  { value: "Europe/Paris", label: "Paris (CET)", abbr: "CET/CEST" },
  { value: "Asia/Tokyo", label: "Tokyo (JST)", abbr: "JST" },
  { value: "Asia/Shanghai", label: "Shanghai (CST)", abbr: "CST" },
  { value: "Asia/Kolkata", label: "India (IST)", abbr: "IST" },
  { value: "Australia/Sydney", label: "Sydney (AEST)", abbr: "AEST/AEDT" },
  { value: "UTC", label: "UTC", abbr: "UTC" },
] as const;

export type TimezoneId = typeof TIMEZONES[number]["value"] | string;

export interface CalendarEvent extends EventInput {
  id: string;
  title: string;
  start: Date;
  end: Date;
  description?: string;
  location?: string;
  color?: EventColor;
  recurrence?: RecurrenceRule;
  rruleString?: string;
  timezone?: TimezoneId;
}

export default function Home() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentFilename, setCurrentFilename] = useState("calendar.ics");
  const [isDirty, setIsDirty] = useState(false);
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false);
  const [pendingFile, setPendingFile] = useState<{ events: CalendarEvent[]; filename: string } | null>(null);

  // Capture hash before React Strict Mode can double-run the effect and find it cleared.
  const shareHash = useRef(typeof window !== "undefined" ? window.location.hash : "");

  useEffect(() => {
    const hash = shareHash.current;
    if (!hash || !hash.startsWith("#data=")) return;
    shareHash.current = ""; // prevent double-processing

    const encoded = hash.slice("#data=".length);
    if (!encoded) return;

    try {
      const sharedEvents = deserializeEvents(encoded);
      if (sharedEvents.length > 0) {
        setEvents(sharedEvents);
        setCurrentFilename("shared-calendar.ics");
        setIsDirty(false);
      }
    } catch (err) {
      console.error("Failed to load shared calendar:", err);
      alert("Could not load shared calendar data: " + (err instanceof Error ? err.message : String(err)));
    }
    history.replaceState(null, "", window.location.pathname);
  }, []);

  const loadFile = useCallback((newEvents: CalendarEvent[], filename: string) => {
    setEvents(newEvents);
    setCurrentFilename(filename);
    setIsDirty(false);
  }, []);

  const handleFileOpened = useCallback((newEvents: CalendarEvent[], filename: string) => {
    if (isDirty) {
      setPendingFile({ events: newEvents, filename });
      setShowUnsavedDialog(true);
    } else {
      loadFile(newEvents, filename);
    }
  }, [isDirty, loadFile]);

  const handleSaveAndOpen = useCallback(() => {
    const icsContent = exportToICS(events);
    downloadFile(icsContent, currentFilename);
    if (pendingFile) {
      loadFile(pendingFile.events, pendingFile.filename);
    }
    setShowUnsavedDialog(false);
    setPendingFile(null);
  }, [events, currentFilename, pendingFile, loadFile]);

  const handleDiscardAndOpen = useCallback(() => {
    if (pendingFile) {
      loadFile(pendingFile.events, pendingFile.filename);
    }
    setShowUnsavedDialog(false);
    setPendingFile(null);
  }, [pendingFile, loadFile]);

  const handleCancelOpen = useCallback(() => {
    setShowUnsavedDialog(false);
    setPendingFile(null);
  }, []);

  const handleSave = useCallback(() => {
    const icsContent = exportToICS(events);
    downloadFile(icsContent, currentFilename);
    setIsDirty(false);
  }, [events, currentFilename]);

  const handleSaveAsCompleted = useCallback(() => {
    setIsDirty(false);
  }, []);

  const handleEventClick = useCallback((event: CalendarEvent) => {
    setSelectedEvent(event);
    setIsModalOpen(true);
  }, []);

  const handleEventUpdate = useCallback((updatedEvent: CalendarEvent) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === updatedEvent.id ? updatedEvent : e))
    );
    setIsDirty(true);
  }, []);

  const handleEventSave = useCallback((savedEvent: CalendarEvent) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === savedEvent.id ? savedEvent : e))
    );
    setIsModalOpen(false);
    setSelectedEvent(null);
    setIsDirty(true);
  }, []);

  const handleEventDelete = useCallback((eventId: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
    setIsModalOpen(false);
    setSelectedEvent(null);
    setIsDirty(true);
  }, []);

  const handleDateSelect = useCallback((start: Date, end: Date, allDay: boolean) => {
    const newEvent: CalendarEvent = {
      id: crypto.randomUUID(),
      title: "",
      start,
      end,
      color: "blue",
      recurrence: { frequency: "none" },
    };
    setEvents((prev) => [...prev, newEvent]);
    setSelectedEvent(newEvent);
    setIsModalOpen(true);
  }, []);

  const handleModalClose = useCallback(() => {
    if (selectedEvent && !selectedEvent.title) {
      setEvents((prev) => prev.filter((e) => e.id !== selectedEvent.id));
    }
    setIsModalOpen(false);
    setSelectedEvent(null);
  }, [selectedEvent]);

  return (
    <div className="min-h-screen bg-[#1a1a1a]">
      <header className="bg-[#252525] border-b border-[#333]">
        <div className="max-w-full mx-auto px-4 py-2">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold text-[#e5e5e5]">
              Calendar Editor — {currentFilename}{isDirty ? " *" : ""}
            </h1>
            <div className="flex items-center gap-3">
              <FileUpload onFileOpened={handleFileOpened} />
              <button
                onClick={handleSave}
                className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-[#ccc] bg-[#2a2a2a] border border-[#444] rounded hover:bg-[#3a3a3a] hover:text-white transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
                  />
                </svg>
                Save
              </button>
              <ExportMenu events={events} filename={currentFilename} onSaved={handleSaveAsCompleted} />
              <ShareButton events={events} />
            </div>
          </div>
        </div>
      </header>

      <main className="p-2">
        <div className="rounded border border-[#333]">
          <Calendar
            events={events}
            onEventClick={handleEventClick}
            onEventUpdate={handleEventUpdate}
            onDateSelect={handleDateSelect}
          />
        </div>
      </main>

      {isModalOpen && selectedEvent && (
        <EventModal
          event={selectedEvent}
          isNew={!selectedEvent.title}
          onSave={handleEventSave}
          onDelete={handleEventDelete}
          onClose={handleModalClose}
        />
      )}

      {showUnsavedDialog && (
        <UnsavedChangesDialog
          onSaveAndOpen={handleSaveAndOpen}
          onDiscard={handleDiscardAndOpen}
          onCancel={handleCancelOpen}
        />
      )}
    </div>
  );
}
