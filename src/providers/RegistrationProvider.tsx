"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getMyRegistrations, getEventById } from "@/lib/events-api";
import type { Event } from "@/schemas/event";
import { useAuth } from "@/providers/AuthProvider";
import { Registration } from "@/schemas/registration";

type RegistrationsState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; registrations: Registration[] };

type Ctx = {
  state: RegistrationsState;
  reload: () => void;
  addRegistration: (r: Registration) => void;
  removeRegistration: (id: string) => void;
  events: Record<string, Event>; // versiuni proaspete, per id
  refreshEvent: (eventId: string) => Promise<void>;
};

const RegistrationsContext = createContext<Ctx | null>(null);

export function RegistrationsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId } = useAuth();
  const [state, setState] = useState<RegistrationsState>({ status: "idle" });
  const [events, setEvents] = useState<Record<string, Event>>({});
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!userId) {
      setState({ status: "error", message: "This user is not authenticated!" });
      return;
    }
    let cancelled = false;
    setState({ status: "loading" });
    getMyRegistrations(userId)
      .then((registrations) => {
        if (!cancelled) setState({ status: "success", registrations });
      })
      .catch((err) => {
        if (!cancelled) setState({ status: "error", message: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, [userId, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  const addRegistration = useCallback((r: Registration) => {
    setState((prev) =>
      prev.status === "success"
        ? { status: "success", registrations: [...prev.registrations, r] }
        : prev,
    );
  }, []);

  const removeRegistration = useCallback((id: string) => {
    setState((prev) =>
      prev.status === "success"
        ? {
            status: "success",
            registrations: prev.registrations.filter((r) => r.id !== id),
          }
        : prev,
    );
  }, []);

  const refreshEvent = useCallback(async (eventId: string) => {
    try {
      const fresh = await getEventById(eventId);
      if (fresh.availability.kind=== "limited" ){
        fresh.availability.remaining = 0;
      }
      setEvents((prev) => ({ ...prev, [eventId]: fresh }));
    } catch {
      
    }
  }, []);

  const value = useMemo(
    () => ({
      state,
      reload,
      addRegistration,
      removeRegistration,
      events,
      refreshEvent,
    }),
    [state, reload, addRegistration, removeRegistration, events, refreshEvent],
  );

  return (
    <RegistrationsContext.Provider value={value}>
      {children}
    </RegistrationsContext.Provider>
  );
}

export function useRegistrations() {
  const ctx = useContext(RegistrationsContext);
  if (!ctx)
    throw new Error(
      "useRegistrations must be used within RegistrationsProvider",
    );
  return ctx;
}

export function useLiveEvent(event: Event): Event {
  const { events } = useRegistrations();
  return events[event.id] ?? event;
}
