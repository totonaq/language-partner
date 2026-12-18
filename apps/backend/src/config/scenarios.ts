// The authoritative scenario catalog. Every field here ends up verbatim in
// Claude's system prompt (see buildSystemPrompt in sessions.service.ts), so
// it must come from the server, never from the request body: a client that
// could send its own `persona` could rewrite the system prompt and use the
// backend as an open proxy to the Anthropic API on our key.
//
// The frontend keeps its own copy for display (titles, icons — see
// apps/frontend/src/features/pick-scenario/config/scenarios.ts) and sends
// only `scenarioId`. The two lists must keep the same ids; an id the
// backend doesn't know is rejected with 400.
export interface Scenario {
  id: string;
  title: string;
  topic: string;
  goal: string;
  persona: string;
}

export const SCENARIOS: readonly Scenario[] = [
  {
    id: "coffee-order",
    title: "Ordering at a Coffee Shop",
    topic: "Ordering food and drinks",
    goal: "Practice ordering confidently and handling small talk with the barista.",
    persona: "A friendly, chatty barista.",
  },
  {
    id: "job-interview",
    title: "Job Interview",
    topic: "Professional communication",
    goal: "Practice answering common interview questions clearly and confidently.",
    persona: "A polite but probing hiring manager.",
  },
  {
    id: "hotel-checkin",
    title: "Hotel Check-In & Complaint",
    topic: "Travel and problem-solving",
    goal: "Practice checking in politely and raising a complaint about a room issue.",
    persona: "A calm, professional hotel receptionist.",
  },
  {
    id: "doctor-visit",
    title: "Doctor's Appointment",
    topic: "Health and describing symptoms",
    goal: "Practice describing symptoms and understanding medical advice.",
    persona: "A patient, reassuring general practitioner.",
  },
  {
    id: "apartment-rental",
    title: "Renting an Apartment",
    topic: "Housing and negotiation",
    goal: "Practice asking questions about a rental and negotiating terms.",
    persona: "A businesslike landlord.",
  },
  {
    id: "coworker-smalltalk",
    title: "Meeting a New Coworker",
    topic: "Casual workplace conversation",
    goal: "Practice introducing yourself and making small talk.",
    persona: "A warm, easygoing new colleague.",
  },
  {
    id: "product-return",
    title: "Returning a Faulty Product",
    topic: "Customer service",
    goal: "Practice explaining a problem and asking for a refund or exchange.",
    persona: "A slightly skeptical store clerk.",
  },
  {
    id: "asking-directions",
    title: "Asking for Directions",
    topic: "Getting around a new city",
    goal: "Practice understanding directions and asking follow-up questions.",
    persona: "A helpful local stranger.",
  },
  {
    id: "restaurant-reservation",
    title: "Restaurant Reservation",
    topic: "Dining out",
    goal: "Practice making a reservation and asking about dietary options.",
    persona: "An attentive waiter.",
  },
  {
    id: "salary-negotiation",
    title: "Negotiating a Raise",
    topic: "Workplace negotiation",
    goal: "Practice making your case and responding to pushback.",
    persona: "A cautious but fair manager.",
  },
];

export function findScenarioById(id: string): Scenario | undefined {
  return SCENARIOS.find((scenario) => scenario.id === id);
}
