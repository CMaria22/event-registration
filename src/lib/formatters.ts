import {Availability} from "@/schemas/event"

export function formatEventDate(dateStr: string) {
  const [year, month, day] = dateStr.split("-");
  const date = new Date(
    Date.UTC(parseInt(year), parseInt(month) - 1, parseInt(day), 0, 0, 0, 0),
  );
  const options: Intl.DateTimeFormatOptions = {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  };

  const dataFormatted = new Intl.DateTimeFormat("en-US", options).formatToParts(
    date,
  );
  const monthFormatted = dataFormatted.find((p) => p.type === "month")?.value;
  const dayFormatted = dataFormatted.find((p) => p.type === "day")?.value;
  const weekdayFormatted = dataFormatted.find(
    (p) => p.type === "weekday",
  )?.value;
  const yearFormatted = dataFormatted.find((p) => p.type === "year")?.value;

  return { monthFormatted, dayFormatted, weekdayFormatted, yearFormatted };
}


export function getAvailabilityBadge(availability: Availability) {
  switch (availability.kind) {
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
      if (availability.remaining === 0) {
        return {
          label: "Sold out",
          className: "bg-[#FEE2E2] text-danger",
        };
      } else {
        return {
          label: `${availability.remaining} ${availability.remaining === 1 ? "spot" : "spots"} left`,
          className: "bg-[#DCF5E7] text-success",
        };
      }
    default:
      const _exhaustiveCheck: never = availability;
      throw new Error(
        `Unhandled availability: ${JSON.stringify(_exhaustiveCheck)}`,
      );
  }
}

export function formatFee(fee: number) {
  if (fee === 0) return "Free";
  return `$${fee}`;
}

export const BANNER_THEMES = [
  "bg-gradient-to-br from-[#4738C8] via-[#7A5AF8] to-[#A678F9]", // purple
  "bg-gradient-to-br from-[#23649E] via-[#4CA0C2] to-[#87D6DF]", // blue
  "bg-gradient-to-br from-[#8F4158] via-[#C77378] to-[#F7B69B]", // coral
  "bg-gradient-to-br from-[#1C646B] via-[#49A59B] to-[#8EDEC2]", // teal
];
