export const MIN_DAYS = 3;
export const MAX_DAYS = 14;

export const DAY_OPTIONS = Array.from(
  { length: MAX_DAYS - MIN_DAYS + 1 },
  (_, i) => MIN_DAYS + i,
);

export const TRAVELER_VALUES = ["Solo", "Couple", "Family", "Friends"] as const;
export type TravelerOption = (typeof TRAVELER_VALUES)[number];

export const BUDGET_VALUES = ["Budget", "Moderate", "Luxury"] as const;
export type BudgetOption = (typeof BUDGET_VALUES)[number];

export const PACE_VALUES = ["Relaxed", "Balanced", "Packed"] as const;
export type PaceOption = (typeof PACE_VALUES)[number];

export const INTEREST_OPTIONS = [
  "Food",
  "Temples",
  "Hidden Gems",
  "Nature",
  "Culture",
  "Beach",
  "Adventure",
  "Road Trip",
] as const;
export type InterestOption = (typeof INTEREST_OPTIONS)[number];

export interface TripRequest {
  destination: string;
  days: number;
  startDate: string | null; // YYYY-MM-DD or null
  travelers: TravelerOption;
  budget: BudgetOption;
  pace: PaceOption;
  interests: InterestOption[];
  notes: string;
}

export interface ItinerarySlot {
  time: string;
  title: string;
  detail: string;
  neighborhood?: string;
  estimatedCostUsd?: number;
}

export interface ItineraryDay {
  dayNumber: number;
  theme: string;
  summary?: string;
  slots: ItinerarySlot[];
}

export interface GeneratedItinerary {
  title: string;
  summary: string;
  days: ItineraryDay[];
}

export interface GenerateTripResponse {
  itinerary: GeneratedItinerary;
  model: string;
  generatedAt: string;
}
