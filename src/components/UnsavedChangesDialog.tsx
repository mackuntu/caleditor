"use client";

import { useEffect } from "react";

interface UnsavedChangesDialogProps {
  onSaveAndOpen: () => void;
  onDiscard: () => void;
  onCancel: () => void;
}

export default function UnsavedChangesDialog({
  onSaveAndOpen,
  onDiscard,
  onCancel,
}: UnsavedChangesDialogProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/60"
        onClick={onCancel}
      />
      <div className="relative bg-[#2a2a2a] rounded-lg shadow-xl w-full max-w-sm mx-4 p-5 border border-[#444]">
        <h2 className="text-lg font-semibold text-[#e5e5e5] mb-2">
          Unsaved Changes
        </h2>
        <p className="text-sm text-[#999] mb-5">
          You have unsaved changes. What would you like to do?
        </p>
        <div className="flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="px-3 py-1.5 text-sm font-medium text-[#999] hover:text-[#ccc] hover:bg-[#333] rounded border border-[#444]"
          >
            Cancel
          </button>
          <button
            onClick={onDiscard}
            className="px-3 py-1.5 text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-900/30 rounded border border-red-800"
          >
            Discard
          </button>
          <button
            onClick={onSaveAndOpen}
            className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded"
          >
            Save &amp; Open
          </button>
        </div>
      </div>
    </div>
  );
}
