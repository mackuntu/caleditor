"use client";

import { useState, useRef, useEffect } from "react";
import { exportToICS, exportToOutlook, downloadFile } from "@/lib/ics-exporter";
import { CalendarEvent } from "@/app/page";

interface ExportMenuProps {
  events: CalendarEvent[];
}

export default function ExportMenu({ events }: ExportMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleExportICS = () => {
    if (events.length === 0) {
      alert("No events to export");
      return;
    }
    const icsContent = exportToICS(events);
    downloadFile(icsContent, "calendar.ics");
    setIsOpen(false);
  };

  const handleExportOutlook = () => {
    if (events.length === 0) {
      alert("No events to export");
      return;
    }
    const icsContent = exportToOutlook(events);
    downloadFile(icsContent, "calendar-outlook.ics");
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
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
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
          />
        </svg>
        Export
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-10">
          <div className="py-1">
            <button
              onClick={handleExportICS}
              className="w-full px-4 py-2 text-sm text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <div className="font-medium">Export as ICS</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Standard iCalendar format
              </div>
            </button>
            <button
              onClick={handleExportOutlook}
              className="w-full px-4 py-2 text-sm text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <div className="font-medium">Export for Outlook</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Outlook-compatible format
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
