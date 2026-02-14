"use client";

import { useState, useEffect, useRef } from "react";
import { CalendarEvent, EventColor, RecurrenceRule, RecurrenceFrequency, TIMEZONES, TimezoneId } from "@/app/page";

interface EventModalProps {
  event: CalendarEvent;
  isNew?: boolean;
  onSave: (event: CalendarEvent) => void;
  onDelete: (eventId: string) => void;
  onClose: () => void;
}

const EVENT_COLORS: { value: EventColor; label: string; bg: string }[] = [
  { value: "blue", label: "Blue", bg: "#4a6fa5" },
  { value: "purple", label: "Purple", bg: "#7b5ea7" },
  { value: "red", label: "Red", bg: "#a54a4a" },
  { value: "yellow", label: "Yellow", bg: "#8b7b3a" },
  { value: "green", label: "Green", bg: "#4a8b5a" },
  { value: "orange", label: "Orange", bg: "#a5724a" },
  { value: "cyan", label: "Cyan", bg: "#4a8b8b" },
  { value: "pink", label: "Pink", bg: "#a54a7b" },
];

const FREQUENCY_OPTIONS: { value: RecurrenceFrequency; label: string }[] = [
  { value: "none", label: "Does not repeat" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

const DAYS_OF_WEEK = [
  { value: "MO", label: "Mon" },
  { value: "TU", label: "Tue" },
  { value: "WE", label: "Wed" },
  { value: "TH", label: "Thu" },
  { value: "FR", label: "Fri" },
  { value: "SA", label: "Sat" },
  { value: "SU", label: "Sun" },
];

function formatDateTimeLocal(date: Date): string {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function formatDateLocal(date: Date): string {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getRecurrenceDescription(recurrence: RecurrenceRule | undefined): string {
  if (!recurrence || recurrence.frequency === "none") return "Does not repeat";

  let desc = "";
  const interval = recurrence.interval || 1;

  switch (recurrence.frequency) {
    case "daily":
      desc = interval === 1 ? "Daily" : `Every ${interval} days`;
      break;
    case "weekly":
      desc = interval === 1 ? "Weekly" : `Every ${interval} weeks`;
      if (recurrence.byDay && recurrence.byDay.length > 0) {
        const dayNames = recurrence.byDay.map(d =>
          DAYS_OF_WEEK.find(day => day.value === d)?.label || d
        ).join(", ");
        desc += ` on ${dayNames}`;
      }
      break;
    case "monthly":
      desc = interval === 1 ? "Monthly" : `Every ${interval} months`;
      break;
    case "yearly":
      desc = interval === 1 ? "Yearly" : `Every ${interval} years`;
      break;
  }

  if (recurrence.count) {
    desc += `, ${recurrence.count} times`;
  } else if (recurrence.until) {
    desc += `, until ${recurrence.until.toLocaleDateString()}`;
  }

  return desc;
}

function getLocalTimezone(): TimezoneId {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export default function EventModal({ event, isNew, onSave, onDelete, onClose }: EventModalProps) {
  const titleInputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState(event.title);
  const [start, setStart] = useState(formatDateTimeLocal(event.start));
  const [end, setEnd] = useState(formatDateTimeLocal(event.end));
  const [description, setDescription] = useState(event.description || "");
  const [location, setLocation] = useState(event.location || "");
  const [color, setColor] = useState<EventColor>(event.color || "blue");
  const [timezone, setTimezone] = useState<TimezoneId>(event.timezone || getLocalTimezone());

  // Recurrence state
  const [frequency, setFrequency] = useState<RecurrenceFrequency>(
    event.recurrence?.frequency || "none"
  );
  const [interval, setInterval] = useState(event.recurrence?.interval || 1);
  const [byDay, setByDay] = useState<string[]>(event.recurrence?.byDay || []);
  const [endType, setEndType] = useState<"never" | "count" | "until">(
    event.recurrence?.count ? "count" : event.recurrence?.until ? "until" : "never"
  );
  const [count, setCount] = useState(event.recurrence?.count || 10);
  const [until, setUntil] = useState(
    event.recurrence?.until ? formatDateLocal(event.recurrence.until) : ""
  );
  const [showRecurrenceDetails, setShowRecurrenceDetails] = useState(false);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  useEffect(() => {
    if (isNew && titleInputRef.current) {
      titleInputRef.current.focus();
    }
  }, [isNew]);

  const toggleDay = (day: string) => {
    setByDay(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const handleSave = () => {
    let recurrence: RecurrenceRule | undefined;

    if (frequency !== "none") {
      recurrence = {
        frequency,
        interval: interval > 1 ? interval : undefined,
        byDay: frequency === "weekly" && byDay.length > 0 ? byDay : undefined,
        count: endType === "count" ? count : undefined,
        until: endType === "until" && until ? new Date(until) : undefined,
      };
    }

    onSave({
      ...event,
      title,
      start: new Date(start),
      end: new Date(end),
      description: description || undefined,
      location: location || undefined,
      color,
      timezone,
      recurrence,
      rruleString: undefined,
    });
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this event?")) {
      onDelete(event.id);
    }
  };

  // Check if current timezone is in the list
  const currentTzInList = TIMEZONES.some(tz => tz.value === timezone);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
      />
      <div className="relative bg-[#2a2a2a] rounded-lg shadow-xl w-full max-w-md mx-4 p-5 border border-[#444] max-h-[90vh] overflow-y-auto">
        <h2 className="text-lg font-semibold text-[#e5e5e5] mb-4">
          {isNew ? "New Event" : "Edit Event"}
        </h2>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-[#999] mb-1">
              Title
            </label>
            <input
              ref={titleInputRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#1e1e1e] border border-[#444] rounded text-[#e5e5e5] focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-[#999] mb-1">
                Start
              </label>
              <input
                type="datetime-local"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#1e1e1e] border border-[#444] rounded text-[#e5e5e5] focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#999] mb-1">
                End
              </label>
              <input
                type="datetime-local"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#1e1e1e] border border-[#444] rounded text-[#e5e5e5] focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Timezone */}
          <div>
            <label className="block text-sm font-medium text-[#999] mb-1">
              Timezone
            </label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#1e1e1e] border border-[#444] rounded text-[#e5e5e5] focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            >
              {!currentTzInList && (
                <option value={timezone}>{timezone}</option>
              )}
              {TIMEZONES.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label} ({tz.abbr})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#999] mb-1">
              Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Add location"
              className="w-full px-3 py-2 text-sm bg-[#1e1e1e] border border-[#444] rounded text-[#e5e5e5] placeholder-[#666] focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#999] mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add description"
              rows={2}
              className="w-full px-3 py-2 text-sm bg-[#1e1e1e] border border-[#444] rounded text-[#e5e5e5] placeholder-[#666] focus:ring-1 focus:ring-blue-500 focus:border-blue-500 resize-none"
            />
          </div>

          {/* Recurrence Section */}
          <div>
            <label className="block text-sm font-medium text-[#999] mb-1">
              Repeat
            </label>
            <div className="flex items-center gap-2">
              <select
                value={frequency}
                onChange={(e) => {
                  setFrequency(e.target.value as RecurrenceFrequency);
                  if (e.target.value !== "none") {
                    setShowRecurrenceDetails(true);
                  }
                }}
                className="flex-1 px-3 py-2 text-sm bg-[#1e1e1e] border border-[#444] rounded text-[#e5e5e5] focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                {FREQUENCY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {frequency !== "none" && (
                <button
                  type="button"
                  onClick={() => setShowRecurrenceDetails(!showRecurrenceDetails)}
                  className="px-2 py-2 text-sm text-[#999] hover:text-white"
                >
                  {showRecurrenceDetails ? "▲" : "▼"}
                </button>
              )}
            </div>

            {frequency !== "none" && (
              <p className="mt-1 text-xs text-[#888]">
                {getRecurrenceDescription({
                  frequency,
                  interval,
                  byDay: frequency === "weekly" ? byDay : undefined,
                  count: endType === "count" ? count : undefined,
                  until: endType === "until" && until ? new Date(until) : undefined,
                })}
              </p>
            )}

            {/* Recurrence Details */}
            {frequency !== "none" && showRecurrenceDetails && (
              <div className="mt-3 p-3 bg-[#1e1e1e] rounded border border-[#444] space-y-3">
                {/* Interval */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-[#999]">Every</span>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={interval}
                    onChange={(e) => setInterval(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 px-2 py-1 text-sm bg-[#2a2a2a] border border-[#444] rounded text-[#e5e5e5] text-center"
                  />
                  <span className="text-sm text-[#999]">
                    {frequency === "daily" && (interval === 1 ? "day" : "days")}
                    {frequency === "weekly" && (interval === 1 ? "week" : "weeks")}
                    {frequency === "monthly" && (interval === 1 ? "month" : "months")}
                    {frequency === "yearly" && (interval === 1 ? "year" : "years")}
                  </span>
                </div>

                {/* Days of week for weekly */}
                {frequency === "weekly" && (
                  <div>
                    <span className="text-sm text-[#999] block mb-2">On days:</span>
                    <div className="flex gap-1 flex-wrap">
                      {DAYS_OF_WEEK.map((day) => (
                        <button
                          key={day.value}
                          type="button"
                          onClick={() => toggleDay(day.value)}
                          className={`px-2 py-1 text-xs rounded ${
                            byDay.includes(day.value)
                              ? "bg-blue-600 text-white"
                              : "bg-[#2a2a2a] text-[#999] hover:bg-[#3a3a3a]"
                          }`}
                        >
                          {day.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* End condition */}
                <div>
                  <span className="text-sm text-[#999] block mb-2">Ends:</span>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="endType"
                        checked={endType === "never"}
                        onChange={() => setEndType("never")}
                        className="text-blue-600"
                      />
                      <span className="text-sm text-[#ccc]">Never</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="endType"
                        checked={endType === "count"}
                        onChange={() => setEndType("count")}
                        className="text-blue-600"
                      />
                      <span className="text-sm text-[#ccc]">After</span>
                      <input
                        type="number"
                        min="1"
                        max="999"
                        value={count}
                        onChange={(e) => setCount(Math.max(1, parseInt(e.target.value) || 1))}
                        disabled={endType !== "count"}
                        className="w-16 px-2 py-1 text-sm bg-[#2a2a2a] border border-[#444] rounded text-[#e5e5e5] text-center disabled:opacity-50"
                      />
                      <span className="text-sm text-[#ccc]">occurrences</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="endType"
                        checked={endType === "until"}
                        onChange={() => setEndType("until")}
                        className="text-blue-600"
                      />
                      <span className="text-sm text-[#ccc]">On</span>
                      <input
                        type="date"
                        value={until}
                        onChange={(e) => setUntil(e.target.value)}
                        disabled={endType !== "until"}
                        className="px-2 py-1 text-sm bg-[#2a2a2a] border border-[#444] rounded text-[#e5e5e5] disabled:opacity-50"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#999] mb-2">
              Color
            </label>
            <div className="flex gap-2 flex-wrap">
              {EVENT_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setColor(c.value)}
                  className={`w-7 h-7 rounded-full border-2 transition-all ${
                    color === c.value
                      ? "border-white scale-110"
                      : "border-transparent hover:border-[#666]"
                  }`}
                  style={{ backgroundColor: c.bg }}
                  title={c.label}
                />
              ))}
            </div>
          </div>
        </div>

        <div className={`mt-5 flex ${isNew ? "justify-end" : "justify-between"}`}>
          {!isNew && (
            <button
              onClick={handleDelete}
              className="px-3 py-1.5 text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-900/30 rounded"
            >
              Delete
            </button>
          )}
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-sm font-medium text-[#999] hover:text-[#ccc] hover:bg-[#333] rounded border border-[#444]"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
