import { getEventById } from "@/lib/events-api";
import { EventDetails } from "@/schemas/event";
import { useEffect, useState } from "react";


export function useGetEventById(id: string) {
  const [event, setEvent] = useState<EventDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadEvent = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getEventById(id);
        if (!cancelled) {
          setEvent(res);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "An unknown error occurred",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadEvent();

    return () => {
      cancelled = true;
    };
  }, [id]);

  return { event, error, loading };
}
