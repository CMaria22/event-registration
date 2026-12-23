"use client";

import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

interface ModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onClose: () => void;
  error?: string | null;
  fallbackFocusId?: string;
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
  error,
  fallbackFocusId,
  loading,
  title,
  description,
  labelledBy,
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const keepRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement as HTMLElement | null;
    keepRef.current?.focus();

    return () => {
      if (opener?.isConnected) opener.focus();
      else if (fallbackFocusId)
        document.getElementById(fallbackFocusId)?.focus();
    };
  }, [isOpen, fallbackFocusId]);
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onCancel();
      if (e.key !== "Tab") return;

      const items = dialogRef.current?.querySelectorAll<HTMLElement>(
        "button:not([disabled]), a[href], input, select, textarea",
      );
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const outside = !dialogRef.current?.contains(document.activeElement);

      if (e.shiftKey && (document.activeElement === first || outside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || outside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen,onCancel, loading]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
      onClick={() => !loading && onCancel()}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className="w-full max-w-md rounded-2xl border border-slate-200/70 bg-white p-7 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
       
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

        {error && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            ref={keepRef}
            type="button"
            onClick={() => !loading && onCancel()}
            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 shadow-xs transition hover:bg-slate-50 active:scale-[0.99]"
          >
            Keep registration
          </button>
          <button
            type="button"
            onClick={() => !loading && onClose()}
            aria-disabled={loading}
            className="cursor-pointer rounded-lg bg-[#B04A55] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#9A3F49] active:scale-[0.99] aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
          >
            {loading ? "Cancelling..." : "Yes, cancel"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
