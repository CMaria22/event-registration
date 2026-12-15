"use client";
import Link from "next/link";
import { Event } from "@/schemas/event";
import { RegisterButton } from "./RegisterButton";
import { formatEventDate } from "@/lib/formatters";
import { useLiveEvent } from "@/providers/RegistrationProvider";

interface EventCardProps {
  event: Event;
  colorIndex?: number;
  mode?: "default" | "registering";
}

const BANNER_THEMES = [
  "bg-gradient-to-br from-[#4738C8] via-[#7A5AF8] to-[#A678F9]", // purple
  "bg-gradient-to-br from-[#23649E] via-[#4CA0C2] to-[#87D6DF]", // blue
  "bg-gradient-to-br from-[#8F4158] via-[#C77378] to-[#F7B69B]", // coral
  "bg-gradient-to-br from-[#1C646B] via-[#49A59B] to-[#8EDEC2]", // teal
];

function getAvailabilityBadge(event: Event) {
  switch (event.availability.kind) {
    case "unlimited":
      return {
        label: "Unlimited seats",
        className: "bg-[#EDE9FE] text-deep-violet",
      };
    case "unknown":
      return {
        label: "Availability unavailable",
        className: "bg-[#EDE9FE] text-deep-violet",
      };
    case "limited":
      if (event.availability.remaining === 0) {
        return {
          label: "Sold out",
          className: "bg-[#FEE2E2] text-danger",
        };
      } else {
        return {
          label: `${event.availability.remaining} ${event.availability.remaining === 1 ? "spot" : "spots"} left`,
          className: "bg-[#DCF5E7] text-success",
        };
      }
    default:
      const _exhaustiveCheck: never = event.availability;
      throw new Error(
        `Unhandled availability: ${JSON.stringify(_exhaustiveCheck)}`,
      );
  }
}

function formatFee(fee: number) {
  if (fee === 0) return "Free";
  return `$${fee}`;
}

export function EventCard({
  event:initialEvent,
  colorIndex = 0,
  mode = "default",
}: EventCardProps) {
  const event = useLiveEvent(initialEvent);
  const isRegistering = mode === "registering";
  const { monthFormatted, dayFormatted, weekdayFormatted, yearFormatted } =
    formatEventDate(event.date);
  const badge = getAvailabilityBadge(event);
  const themeClass = BANNER_THEMES[colorIndex % BANNER_THEMES.length];

  return (
    <article className="group flex flex-col bg-white border border-border/80 rounded-2xl p-3.5 shadow-xs hover:shadow-md hover:border-slate-300/90 transition-all">
      <div
        className={`relative h-40 w-full rounded-xl p-4 flex-col justify-end overflow-hidden ${themeClass} ${
          isRegistering ? "hidden sm:flex" : "flex"
        }`}
      >
        <div
          className="absolute -right-6 -top-6 h-36 w-36 rounded-full bg-white/10 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute right-8 -bottom-10 h-32 w-32 rounded-full bg-white/10 pointer-events-none"
          aria-hidden="true"
        />

        <div
          className={`absolute top-3 right-3 bg-white rounded-xl px-2.5 py-1.5 text-center shadow-xs min-w-[44px] ${
            isRegistering ? "hidden" : ""
          }`}
        >
          <span className="block text-[10px] font-bold uppercase tracking-wider text-primary leading-none">
            {monthFormatted}
          </span>
          <span className="block text-sm font-extrabold text-text leading-tight mt-0.5">
            {dayFormatted}
          </span>
        </div>

        <p
          className={`relative z-10 max-w-[75%] text-white  uppercase leading-[1.12] tracking-tight line-clamp-3 drop-shadow-xs ${
            isRegistering ? "text-3xl font-extrabold" : ""
          }`}
        >
          {event.name}
        </p>
      </div>

      <div className="flex flex-col flex-1 pt-4 px-1">
        <h3 className="text-[15px] font-bold text-slate-900 transition-colors line-clamp-1">
          {event.name}
        </h3>

        <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-2">
          {isRegistering ? (
            <span>
              {weekdayFormatted}, {dayFormatted} {monthFormatted}{" "}
              {yearFormatted} · {event.startTime} – {event?.endTime}
            </span>
          ) : (
            <>
              <span className="whitespace-nowrap">{event.startTime}</span>
              <span>·</span>
              <span className="truncate">{event.location}</span>
            </>
          )}
        </div>

        <div
          className={`flex items-center justify-between gap-2 mt-3.5 ${
            isRegistering ? "hidden" : ""
          }`}
        >
          <span
            data-testid="status-badge"
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold ${badge.className}`}
          >
            {badge.label}
          </span>
          <span className="text-xs text-slate-400 font-medium">
            {event.type}
          </span>
        </div>

        <div
          className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5 pt-4 mt-auto ${
            isRegistering ? "hidden" : ""
          }`}
        >
          <span className="text-sm font-bold text-text whitespace-nowrap">
            {formatFee(event.fee)}
          </span>

          <div className="flex flex-wrap items-center gap-3">
            <RegisterButton
              event={event}
              enabled={
                (event.availability.kind === "limited" &&
                  event.availability.remaining > 0) ||
                event.availability.kind === "unlimited" ||
                event.availability.kind === "unknown"
              }
            />

            <Link
              href={`/events/${event.id}`}
              className="inline-flex items-center justify-center whitespace-nowrap px-3.5 py-2 rounded-xl bg-[#EFEAFE] hover:bg-[#E3DAFD] text-[#6338F5] text-xs font-semibold transition-colors"
            >
              <span>View details</span>
            </Link>
          </div>
        </div>

        {isRegistering && (
          <dl className="hidden sm:block mt-4 border-t border-slate-200 pt-4 space-y-3 text-[15px]">
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">Available seats</dt>
              <dd
                data-testid="available-seats"
                className="font-bold text-slate-900"
              >
                {event.availability.kind === "limited"
                  ? event.availability.remaining
                  : event.availability.kind === "unlimited"
                    ? "Unlimited"
                    : "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">Total</dt>
              <dd className="font-bold text-slate-900">
                {formatFee(event.fee)}
              </dd>
            </div>
          </dl>
        )}
      </div>
    </article>
  );
}
