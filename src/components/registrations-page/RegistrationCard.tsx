import Link from "next/link";
import { BANNER_THEMES, formatEventDate } from "@/lib/formatters";
import type { Registration } from "@/schemas/registration"; 

type RegistrationCardProps = {
  registration: Registration;
  colorIndex?: number;
  onCancel?: (registration: Registration) => void;
};

export function RegistrationCard({
  registration,
  colorIndex = 0,
  onCancel,
}: RegistrationCardProps) {
  const { id_event, event_name, event_date } = registration;
  const themeClass = BANNER_THEMES[colorIndex % BANNER_THEMES.length];
  const { weekdayFormatted, dayFormatted, monthFormatted, yearFormatted } =
    formatEventDate(event_date);

  const dateLabel = `${weekdayFormatted}, ${dayFormatted} ${monthFormatted} ${yearFormatted}`;

  return (
    <article className="flex items-center gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      {/* Thumbnail */}
      <div
        className={`relative flex h-36 w-60 shrink-0 flex-col justify-end overflow-hidden rounded-xl p-4 ${themeClass}`}
      >
        <div
          className="pointer-events-none absolute -right-6 -top-6 h-36 w-36 rounded-full bg-white/10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-10 right-8 h-32 w-32 rounded-full bg-white/10"
          aria-hidden="true"
        />
        <p className="relative z-10 line-clamp-3 max-w-[85%] text-2xl font-extrabold uppercase leading-[1.12] tracking-tight text-white drop-shadow-xs">
          {event_name}
        </p>
      </div>

      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
          Confirmed
        </span>

        <h3 className="truncate text-xl font-bold text-slate-900">
          {event_name}
        </h3>

        <time dateTime={event_date} className="text-sm text-slate-500">
          {dateLabel}
        </time>

        <div className="mt-3 flex items-center gap-3">
          <Link
            href={`/events/${id_event}`}
            className="rounded-lg border border-indigo-200 bg-indigo-50 px-5 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            View event
          </Link>

          <button
            type="button"
            onClick={() => onCancel?.(registration)}
            className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Cancel registration
          </button>
        </div>
      </div>
    </article>
  );
}
