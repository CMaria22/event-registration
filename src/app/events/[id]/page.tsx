"use client";

import { DescriptionSection } from "@/components/events-details/DescriptionSection";
import NameHero from "@/components/events-details/NameHero";
import { RegisterSection } from "@/components/events-details/RegisterSection";
import { useGetEventById } from "@/components/hooks/useGetEventById";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { use } from "react";

export default function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { event, error, loading, retry } = useGetEventById(id);
  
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
