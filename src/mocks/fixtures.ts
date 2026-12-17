import { Event, EventDetails } from "@/schemas/event";
import { Registration } from "@/schemas/registration";

export const events: Event[] = [
  {
    id: "evt-001",
    name: "Product Design Sprint",
    description: "Build better products through a hands-on design sprint.",
    type: "Workshop",
    date: "2026-11-28",
    startTime: "09:00",
    endTime: "12:00",
    location: "Bucharest",
    availability: { kind: "limited", remaining: 5 },
    fee: 0,
  },
  {
    id: "evt-002",
    name: "React Patterns Lab",
    description: "Explore modern React patterns in a practical lab session.",
    type: "Workshop",
    date: "2027-01-12",
    startTime: "09:00",
    endTime: "13:00",
    location: "Online",
    availability: { kind: "unlimited" },
    fee: 0,
  },
  {
    id: "evt-003",
    name: "Design Systems 101",
    description: "An introduction to building and maintaining design systems.",
    type: "Workshop",
    date: "2027-01-18",
    startTime: "09:00",
    endTime: "12:30",
    location: "Cluj-Napoca",
    availability: { kind: "limited", remaining: 0 },
    fee: 0,
  },
  {
    id: "evt-004",
    name: "Frontend Testing Clinic",
    description: "Learn to test your frontend with confidence.",
    type: "Workshop",
    date: "2027-01-26",
    startTime: "09:00",
    endTime: "12:00",
    location: "Online",
    availability: { kind: "unknown" },
    fee: 0,
  },
];

export const eventDetails: EventDetails[] = [
  {
    id: "evt-001",
    name: "Product Design Sprint",
    description: "Build better products through a hands-on design sprint.",
    type: "Workshop",
    date: "2026-11-28",
    location: "Bucharest",
    availability: { kind: "limited", remaining: 5 },
    fee: 0,
    fixedLocation: "Innovation Hub",
    startTime: "09:00",
    endTime: "12:00",
    detailedDescription:
      "A comprehensive session on product design principles.",
    skillsDeveloped: ["UI Design", "UX Research"],
  },
  {
    id: "evt-002",
    name: "React Patterns Lab",
    description: "Explore modern React patterns in a practical lab session.",
    type: "Workshop",
    date: "2027-01-12",
    location: "Online",
    availability: { kind: "unlimited" },
    fee: 0,
    fixedLocation: "Zoom",
    startTime: "09:00",
    endTime: "13:00",
    detailedDescription:
      "A hands-on lab covering modern React patterns such as compound components, custom hooks, render props and state colocation, with practical exercises.",
    skillsDeveloped: ["React", "Component Architecture", "Custom Hooks"],
  },
  {
    id: "evt-003",
    name: "Design Systems 101",
    description: "An introduction to building and maintaining design systems.",
    type: "Workshop",
    date: "2027-01-18",
    location: "Cluj-Napoca",
    availability: { kind: "limited", remaining: 0 },
    fee: 0,
    fixedLocation: "Tech Campus",
    startTime: "09:00",
    endTime: "12:30",
    detailedDescription:
      "An introduction to the foundations of design systems: design tokens, reusable components, documentation and strategies for keeping a system consistent over time.",
    skillsDeveloped: ["Design Tokens", "Component Libraries", "Documentation"],
  },
  {
    id: "evt-004",
    name: "Frontend Testing Clinic",
    description: "Learn to test your frontend with confidence.",
    type: "Workshop",
    date: "2027-01-26",
    location: "Online",
    availability: { kind: "unknown" },
    fee: 0,
    fixedLocation: "Google Meet",
    startTime: "09:00",
    endTime: "12:00",
    detailedDescription:
      "A practical clinic on testing frontend applications, covering unit, integration and end-to-end tests, plus strategies for writing reliable and maintainable test suites.",
    skillsDeveloped: ["Unit Testing", "Integration Testing", "E2E Testing"],
  },
];



export type User = {
  id: string;
  name: string;
};

export const users: User[] = [
  {
    id: "user-id-1",
    name: "Alice",
  },
  {
    id: "user-id-2",
    name: "Bob",
  },
];

export const registrations: Registration[] = [
  /*
  {
    id: "reg-1",
    id_event: "evt-001",
    event_name: "Product Design Sprint",
    event_date: "2026-11-28",
    id_user: "user-id-1",
    date: "2026-11-02",
  },*/
  {
    id: "reg-2",
    id_event: "evt-002",
    event_name: "React Patterns Lab",
    event_date: "2027-01-12",
    id_user: "user-id-1",
    date: "2026-11-05",
  },
  {
    id: "reg-3",
    id_event: "evt-003",
    event_name:"Design Systems 101",
    event_date:"2027-01-18",
    id_user: "user-id-2",
    date: "2026-11-08",
  },
];
