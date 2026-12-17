
import { events as eventFixtures, registrations as registrationFixtures } from "./fixtures";

const initial = () => ({
  events: structuredClone(eventFixtures),
  registrations: structuredClone(registrationFixtures)
});

export const state = initial();

export const resetMockState = () => {
  const fresh = initial();
  state.events = fresh.events;
  state.registrations = fresh.registrations;
};
