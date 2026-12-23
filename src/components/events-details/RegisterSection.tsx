import { formatEventDate } from "@/lib/formatters";
import { EventDetails } from "@/schemas/event";
import { CircleDot, Clock4, Crosshair } from "lucide-react";
import { RegisterButton } from "../reusable-ui/RegisterButton";

export function RegisterSection({ event }: { event: EventDetails }) {
  const { monthFormatted, dayFormatted, weekdayFormatted, yearFormatted } =
    formatEventDate(event.date);
  return (
    <>
      <div className="flex w-full flex-col gap-4 rounded-xl bg-white p-6 shadow-sm lg:w-1/3">
        <span className="w-fit rounded-full bg-violet-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-deep-violet">
          {event.location === "Online"
            ? "Online · Workshop"
            : "In person · Workshop"}
        </span>

        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          {event.name}
        </h1>
        <p className="text-base leading-relaxed text-slate-500">
          {event.description}
        </p>

        <div className="flex flex-col gap-5 border-y border-border py-5">
          <div className="flex items-center gap-3">
            <Clock4 className="h-6 w-6 shrink-0 text-slate-900" />
            <div className="flex flex-col">
              <span className="text-base font-bold text-slate-900">
                {weekdayFormatted}, {monthFormatted} {dayFormatted}{" "}
                {yearFormatted}
              </span>
              <span className="text-xs  text-slate-400">
                {event.startTime} – {event.endTime}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Crosshair className="h-6 w-6 shrink-0 text-slate-900" />
            <div className="flex flex-col">
              <span className="text-base font-bold text-slate-900">
                {event.fixedLocation}
              </span>
              <span className="text-xs  text-slate-400">{event.location}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <CircleDot className="h-6 w-6 shrink-0 text-slate-900" />
            <div className="flex flex-col">
              <span className="text-base font-bold text-slate-900">
                {event.availability.kind === "limited"
                  ? event.availability.remaining + " spots left"
                  : event.availability.kind === "unlimited"
                    ? "Unlimited spots"
                    : "Unknown availability"}
              </span>
              <span className="text-xs  text-slate-400">
                Availability confirmed by mock API
              </span>
            </div>
          </div>
        </div>
        
        <RegisterButton
          event={event}
          enabled={
            (event.availability.kind === "limited" &&
              event.availability.remaining > 0) ||
            event.availability.kind === "unlimited" ||
            event.availability.kind === "unknown"
          }
          label="Register now"
          action="redirect"
        />
        <span className="mx-auto block w-fit rounded-full px-2 py-0.5 text-[11px] tracking-wide text-slate-400">
          {event.fee === 0
            ? "Free event · Confirmation is immediate"
            : `$${event.fee} · Confirmation through email`}
        </span>
      </div>
    </>
  );
}
