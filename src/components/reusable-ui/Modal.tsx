"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";

interface ModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onClose: () => void;
  loading: boolean;
  title: string;
  description: string;
  labelledBy?: string;
  children?: React.ReactNode;
}

export type ModalState =
  | { isOpen: true; id: string; event_name: string }
  | { isOpen: false; id: ""; event_name: "" };

export default function Modal({
  isOpen,
  onCancel,
  onClose,
  loading,
  title,
  description,
  labelledBy,
  children,
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", handleKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onCancel, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className="w-full max-w-md rounded-2xl border border-slate-200/70 bg-white p-7 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className="text-slate-900"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="4.5" fill="currentColor" stroke="none" />
        </svg>

        <h2
          id={labelledBy}
          className="mt-4 text-xl font-bold tracking-tight text-slate-900"
        >
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          {description}
        </p>

        {children}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => onCancel()}
            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 shadow-xs transition hover:bg-slate-50 active:scale-[0.99]"
          >
            Keep registration
          </button>
          <button
            type="button"
            onClick={() => onClose()}
            disabled={loading}
            className="cursor-pointer rounded-lg bg-[#B04A55] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#9A3F49] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Cancelling..." : "Yes, cancel"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
