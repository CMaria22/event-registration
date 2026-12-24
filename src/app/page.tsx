"use client";

import { useEffect, useState } from "react";

const sections = [
  {
    title: "Responsive layout",
    items: [
      "Desktop matches the design",
      "Mobile matches the design",
      "No horizontal scrolling on any page",
    ],
  },
  {
    title: "Keyboard navigation",
    items: [
      "All links, buttons and fields are reachable with Tab",
      "Focus is always visible",
      "The form can be submitted with the keyboard only",
      "On 422, focus moves to the first invalid field",
    ],
  },
  {
    title: "Loading, error and empty states",
    items: [
      "Every page has loading, error and empty states where relevant",
      "401 shows “Session expired” and Retry recovers",
      "409 shows “Event full” and refreshes availability",
      "500 shows retry and keeps the typed values",
      "Buttons are disabled while a request is pending",
    ],
  },
  {
    title: "Final checks",
    items: [
      "MSW is the only HTTP source",
      "lint, typecheck and build pass",
      "Unit and e2e tests pass 10 times in a row",
      "README verified on a fresh clone",
    ],
  },
];

const STORAGE_KEY = "self-review";

export default function SelfReviewPage() {
  const [checked, setChecked] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(
        localStorage.getItem(STORAGE_KEY) ?? "[]",
      );
      if (Array.isArray(saved))
        setChecked(saved.filter((v) => typeof v === "string"));
    } catch {
    
    }
  }, []);

  function toggle(item: string) {
    const next = checked.includes(item)
      ? checked.filter((v) => v !== item)
      : [...checked, item];
    setChecked(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
    }
  }

  
  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: 16 }}>
      <h1>Self-review checklist</h1>

      {sections.map((section) => (
        <fieldset
          key={section.title}
          style={{ marginBottom: 16, borderRadius: 12, padding: 16 }}
        >
          <legend>{section.title}</legend>
          {section.items.map((item) => (
            <label
              key={item}
              style={{ display: "flex", gap: 8, padding: "8px 0" }}
            >
              <input
                type="checkbox"
                checked={checked.includes(item)}
                onChange={() => toggle(item)}
                className="h-4 w-4 accent-deep-violet"
              />
              {item}
            </label>
          ))}
        </fieldset>
      ))}
    </main>
  );
}
