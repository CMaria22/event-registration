"use client";

import { Event } from "@/schemas/event";
import { useRouter } from "next/navigation";

interface RegisterButtonProps {
  event: Event;
  enabled?: boolean;
  label?: string;
}

export function RegisterButton({
  event,
  enabled = true,
  label = "Register",
}: RegisterButtonProps) {
  const router = useRouter();

  return (
    <button
      type="button"
      disabled={!enabled}
      onClick={() => router.push(`/events/${event.id}/register`)}
      className="h-8 px-4 bg-primary hover:bg-deep-violet active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl shadow-xs transition-all cursor-pointer whitespace-nowrap"
    >
      {label}
    </button>
  );
}
