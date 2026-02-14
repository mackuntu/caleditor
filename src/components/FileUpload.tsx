"use client";

import { useState, useCallback, useRef } from "react";
import { parseICSFile, readFileAsText } from "@/lib/ics-parser";
import { CalendarEvent } from "@/app/page";

interface FileUploadProps {
  onFileOpened: (events: CalendarEvent[], filename: string) => void;
}

export default function FileUpload({ onFileOpened }: FileUploadProps) {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.name.endsWith(".ics")) {
        setError("Please upload an ICS file");
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const content = await readFileAsText(file);
        const events = parseICSFile(content);
        onFileOpened(events, file.name);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to parse file");
      } finally {
        setIsLoading(false);
      }
    },
    [onFileOpened]
  );

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
    e.target.value = "";
  };

  return (
    <div className="relative">
      <button
        onClick={handleClick}
        disabled={isLoading}
        className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-[#ccc] bg-[#2a2a2a] border border-[#444] rounded hover:bg-[#3a3a3a] hover:text-white transition-colors disabled:opacity-50"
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
            d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z"
          />
        </svg>
        {isLoading ? "Opening..." : "Open"}
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".ics"
        onChange={handleFileInput}
        className="hidden"
      />
      {error && (
        <p className="absolute top-full left-0 mt-1 text-xs text-red-400 whitespace-nowrap">
          {error}
        </p>
      )}
    </div>
  );
}
