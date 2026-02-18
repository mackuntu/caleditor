"use client";

import { useState, useRef, useEffect } from "react";
import { CalendarEvent } from "@/app/page";
import { buildShareUrl } from "@/lib/url-sharing";

interface ShareButtonProps {
  events: CalendarEvent[];
}

export default function ShareButton({ events }: ShareButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [urlLength, setUrlLength] = useState(0);
  const [copied, setCopied] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleClick = () => {
    if (events.length === 0) {
      alert("No events to share");
      return;
    }
    try {
      const { url, length } = buildShareUrl(events);
      setShareUrl(url);
      setUrlLength(length);
      setCopied(false);
      setIsOpen(true);
    } catch (err) {
      console.error("Failed to generate share URL:", err);
      alert("Failed to generate share URL.");
    }
  };

  const handleCopy = () => {
    // navigator.clipboard requires secure context (HTTPS or localhost).
    // Fall back to execCommand('copy') for HTTP on LAN IPs.
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }).catch(copyViaExecCommand);
    } else {
      copyViaExecCommand();
    }
  };

  const copyViaExecCommand = () => {
    const input = inputRef.current;
    if (!input) return;
    input.select();
    document.execCommand("copy");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative" ref={popoverRef}>
      <button
        onClick={handleClick}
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
            d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
          />
        </svg>
        Share
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1 w-80 bg-[#2a2a2a] rounded shadow-lg border border-[#444] z-50 p-3">
          <div className="text-xs text-[#999] mb-2">Share this calendar via link</div>
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 px-2 py-1.5 text-xs bg-[#1e1e1e] border border-[#333] rounded text-[#e5e5e5] truncate"
              onFocus={(e) => e.target.select()}
            />
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 text-xs font-medium bg-[#4a6fa5] text-white rounded hover:bg-[#5a7fb5] transition-colors whitespace-nowrap"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <div className="mt-2 text-xs text-[#666]">
            {urlLength.toLocaleString()} characters
          </div>
          {urlLength > 8000 && (
            <div className="mt-1 text-xs text-[#c56b6b]">
              This URL is very long and may not work in all browsers.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
