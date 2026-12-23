"use client";
import RegistrationForm from "@/components/registration-page/RegistrationForm";
import { EventCard } from "@/components/reusable-ui/CardEvent";
import {useGetEventById} from "@/components/hooks/useGetEventById";
import { use } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function EventsRegistrationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { event, error, loading,retry } = useGetEventById(id);
  const router = useRouter();
  if (loading) return <p>Loading...</p>;
  if (error) return (
    <div role="alert" className="flex flex-col items-start gap-3 p-6">
      <p>Error: {error}</p>
      <button
        type="button"
        onClick={retry}
        className="h-8 px-4 bg-primary hover:bg-deep-violet text-white text-sm font-semibold rounded-xl cursor-pointer"
      >
        Retry
      </button>
    </div>
  );
  if (!event) return null;
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-6 pb-16 sm: pb-6">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-2 self-start px-4 py-2 text-sm font-medium text-slate-500 hover:text-deep-violet"
      >
        <ArrowLeft className="h-4 w-4" />
        {event.name}
      </button>
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-6 pb-16 sm:flex-row sm:items-center sm:pb-6">
      <EventCard event={event} colorIndex={0} mode="registering" />
      <RegistrationForm event={event} />
    </div>
    </div>
  );
}