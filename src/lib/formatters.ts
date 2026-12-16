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



export const BANNER_THEMES = [
  "bg-gradient-to-br from-[#4738C8] via-[#7A5AF8] to-[#A678F9]", // purple
  "bg-gradient-to-br from-[#23649E] via-[#4CA0C2] to-[#87D6DF]", // blue
  "bg-gradient-to-br from-[#8F4158] via-[#C77378] to-[#F7B69B]", // coral
  "bg-gradient-to-br from-[#1C646B] via-[#49A59B] to-[#8EDEC2]", // teal
];
