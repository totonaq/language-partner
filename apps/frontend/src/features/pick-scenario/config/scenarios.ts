import type { Scenario } from "../model/types";

// Static for the MVP — a curated starting list, not user-editable or
// server-fetched (see root CLAUDE.md, section 1).
//
// Display copy only. The backend keeps the authoritative catalog
// (apps/backend/src/config/scenarios.ts) and builds Claude's system prompt
// from it; this side sends just the `id` when starting a session. Keep the
// ids in sync — an id the backend doesn't know is rejected with 400.
export const SCENARIOS: Scenario[] = [
  {
    id: "coffee-order",
    title: "Ordering at a Coffee Shop",
    topic: "Ordering food and drinks",
    goal: "Practice ordering confidently and handling small talk with the barista.",
    persona: "A friendly, chatty barista.",
    icon: "☕",
  },
  {
    id: "job-interview",
    title: "Job Interview",
    topic: "Professional communication",
    goal: "Practice answering common interview questions clearly and confidently.",
    persona: "A polite but probing hiring manager.",
    icon: "💼",
  },
  {
    id: "hotel-checkin",
    title: "Hotel Check-In & Complaint",
    topic: "Travel and problem-solving",
    goal: "Practice checking in politely and raising a complaint about a room issue.",
    persona: "A calm, professional hotel receptionist.",
    icon: "🏨",
  },
  {
    id: "doctor-visit",
    title: "Doctor's Appointment",
    topic: "Health and describing symptoms",
    goal: "Practice describing symptoms and understanding medical advice.",
    persona: "A patient, reassuring general practitioner.",
    icon: "🩺",
  },
  {
    id: "apartment-rental",
    title: "Renting an Apartment",
    topic: "Housing and negotiation",
    goal: "Practice asking questions about a rental and negotiating terms.",
    persona: "A businesslike landlord.",
    icon: "🏠",
  },
  {
    id: "coworker-smalltalk",
    title: "Meeting a New Coworker",
    topic: "Casual workplace conversation",
    goal: "Practice introducing yourself and making small talk.",
    persona: "A warm, easygoing new colleague.",
    icon: "👋",
  },
  {
    id: "product-return",
    title: "Returning a Faulty Product",
    topic: "Customer service",
    goal: "Practice explaining a problem and asking for a refund or exchange.",
    persona: "A slightly skeptical store clerk.",
    icon: "📦",
  },
  {
    id: "asking-directions",
    title: "Asking for Directions",
    topic: "Getting around a new city",
    goal: "Practice understanding directions and asking follow-up questions.",
    persona: "A helpful local stranger.",
    icon: "🗺️",
  },
  {
    id: "restaurant-reservation",
    title: "Restaurant Reservation",
    topic: "Dining out",
    goal: "Practice making a reservation and asking about dietary options.",
    persona: "An attentive waiter.",
    icon: "🍽️",
  },
  {
    id: "salary-negotiation",
    title: "Negotiating a Raise",
    topic: "Workplace negotiation",
    goal: "Practice making your case and responding to pushback.",
    persona: "A cautious but fair manager.",
    icon: "💰",
  },
];
