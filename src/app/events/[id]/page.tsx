"use client";

import { DescriptionSection } from "@/components/events-details/DescriptionSection";
import NameHero from "@/components/events-details/NameHero";
import { RegisterSection } from "@/components/events-details/RegisterSection";
import { getEventById } from "@/lib/events-api";
import { EventDetails } from "@/schemas/event";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";

export default function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [event, setEvent] = useState<EventDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
     let cancelled = false;
    const loadEvent = async () => {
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
        if (!cancelled)
          setLoading(false);
      }
    };
    loadEvent();
     return () => {
       cancelled = true;
     };
  }, [id]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;
  if (!event) return null;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-6 pb-16 sm: pb-6">
      <button
        onClick={() => router.push("/events")}
        className="inline-flex items-center gap-2 self-start px-4 py-2 text-sm font-medium text-slate-500 hover:text-deep-violet"
      >
        <ArrowLeft className="h-4 w-4" />
        All Events / {event.name}
      </button>

      <div className="flex flex-col gap-3 lg:flex-row lg:gap-6">
        <div className="flex flex-1 flex-col gap-6">
          <NameHero name={event.name} />
          <DescriptionSection
            detailedDescription={event.detailedDescription}
            skillsDeveloped={event.skillsDeveloped}
          />
        </div>
        <RegisterSection event={event} />
      </div>
    </div>
  );
}
