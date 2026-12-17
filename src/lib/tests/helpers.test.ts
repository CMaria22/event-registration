import { expect, test } from "vitest";
import { formatEventDate, getAvailabilityBadge } from "../formatters";
import { Availability } from "@/schemas/event";

function checkFormatDate(
  date: string,
  month: string,
  day: string,
  weekday: string,
  year: string,
): boolean {
  const { monthFormatted, dayFormatted, weekdayFormatted, yearFormatted } =
    formatEventDate(date);

  console.log(monthFormatted);
  return (
    monthFormatted === month &&
    dayFormatted === day &&
    weekdayFormatted === weekday &&
    yearFormatted === year
  );
}

test("date formatter behaviour", async () => {
  expect(
    checkFormatDate("2027-01-01", "Jan", "1", "Friday", "2027"),
  ).toBeTruthy();
  expect(
    checkFormatDate("2024-02-29", "Feb", "29", "Thursday", "2024"),
  ).toBeTruthy();
});
function checkAvailability(availability: Availability) {
  const badge = getAvailabilityBadge(availability);
  return badge.label;
}

test("availability formatter", async () => {
  const labelSoldOut = checkAvailability({ kind: "limited", remaining: 0 });
  expect(labelSoldOut).toBe("Sold out");

  const labelUnlimited = checkAvailability({ kind: "unlimited" });
  expect(labelUnlimited).toBe("Unlimited seats");

  const labelUnknown = checkAvailability({ kind: "unknown" });
  expect(labelUnknown).toBe("Availability unavailable");

  const labelTwoSeats = checkAvailability({ kind: "limited", remaining: 2 });
  expect(labelTwoSeats).toBe("2 spots left");
});
