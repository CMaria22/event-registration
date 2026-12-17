"use client";

import { createRegistration } from "@/lib/events-api";
import { useAuth } from "@/providers/AuthProvider";
import { Event } from "@/schemas/event";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

type Action = "register" | "redirect";

interface RegisterButtonProps {
  event: Event; 
  enabled?: boolean;
  label?: string;
  action?: Action;
 
}
  export const sleep = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms));
export  function RegisterButton({
  event,
  enabled = true, 
  label = "Register",
  action = "register",

}: RegisterButtonProps) {
  const [isLoading, setLoading] = useState(false);

  const isRequesting = useRef(false);
  const router = useRouter();
  const {userId} = useAuth();



  const createRegistrationFunc = async () => {
    if (isRequesting.current) return;

    isRequesting.current = true;

    setLoading(true);

    const body = {
      id_user: userId? userId:"",
      id_event: event.id,
      event_name: event.name,
      event_date: event.date,
      date: new Date().toISOString(),
    };

    try {
      await sleep(200);
      await createRegistration(body);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Unknown error";

      alert(message);
    } finally {
      isRequesting.current = false;
      setLoading(false);
    }
  };
  const handleClick = async () => {
    if (action === "register") {
      await createRegistrationFunc();
    } else if (action === "redirect") {
      router.push(`/events/${event.id}/register`);
    }
  };

  return (
    <button
      type="button"
      disabled={isLoading || !enabled}
      onClick={handleClick}
      className="h-8 px-4 bg-primary hover:bg-deep-violet active:scale-[0.99] disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-xs transition-all cursor-pointer whitespace-nowrap"
    >
      {isLoading ? "Registering..." : label}
    </button>
  );
}
