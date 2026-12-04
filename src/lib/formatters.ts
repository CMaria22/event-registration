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
