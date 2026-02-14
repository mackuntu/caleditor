"use client";

import { useState, useRef, useEffect } from "react";
import { exportToICS, exportToOutlook, downloadFile } from "@/lib/ics-exporter";
import { CalendarEvent } from "@/app/page";

interface ExportMenuProps {
  events: CalendarEvent[];
  filename: string;
  onSaved: () => void;
}

export default function ExportMenu({ events, filename, onSaved }: ExportMenuProps) {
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

  const handleSaveICS = () => {
    if (events.length === 0) {
      alert("No events to save");
      return;
    }
    const icsContent = exportToICS(events);
    downloadFile(icsContent, filename);
    setIsOpen(false);
    onSaved();
  };

  const handleSaveOutlook = () => {
    if (events.length === 0) {
      alert("No events to save");
      return;
    }
    const icsContent = exportToOutlook(events);
    const outlookFilename = filename.replace(/\.ics$/, "-outlook.ics");
    downloadFile(icsContent, outlookFilename);
    setIsOpen(false);
    onSaved();
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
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
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
          />
        </svg>
        Save As
        <svg
          className={`w-3 h-3 transition-transform ${isOpen ? "rotate-180" : ""}`}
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
        <div className="absolute right-0 mt-1 w-44 bg-[#2a2a2a] rounded shadow-lg border border-[#444] z-50">
          <div className="py-1">
            <button
              onClick={handleSaveICS}
              className="w-full px-3 py-2 text-sm text-left text-[#ccc] hover:bg-[#3a3a3a] hover:text-white"
            >
              <div className="font-medium">Save as ICS</div>
              <div className="text-xs text-[#888]">Standard format</div>
            </button>
            <button
              onClick={handleSaveOutlook}
              className="w-full px-3 py-2 text-sm text-left text-[#ccc] hover:bg-[#3a3a3a] hover:text-white"
            >
              <div className="font-medium">Save for Outlook</div>
              <div className="text-xs text-[#888]">With color categories</div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
