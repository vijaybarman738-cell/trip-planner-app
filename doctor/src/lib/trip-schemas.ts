import { z } from "zod";

import {
  BUDGET_VALUES,
  INTEREST_OPTIONS,
  MAX_DAYS,
  MIN_DAYS,
  PACE_VALUES,
  TRAVELER_VALUES,
} from "@/lib/trip-types";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidCalendarDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }
  const [y, m, d] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  return (
    parsed.getUTCFullYear() === y &&
    parsed.getUTCMonth() === m - 1 &&
    parsed.getUTCDate() === d
  );
}

function isNotBeforeYesterdayUtc(value: string): boolean {
  const [y, m, d] = value.split("-").map(Number);
  const targetMs = Date.UTC(y, m - 1, d);
  const now = new Date();
  // Allow a 1-day UTC buffer so phones in any timezone can pick local "today".
  const minMs = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() - 1,
  );
  return targetMs >= minMs;
}

export const TripRequestSchema = z.object({
  destination: z
    .string()
    .trim()
    .min(1, "Please enter a destination.")
    .max(120, "Destination must be 120 characters or fewer."),
  days: z
    .number()
    .int("Trip duration must be a whole number of days.")
    .min(MIN_DAYS, `Trip duration must be at least ${MIN_DAYS} days.`)
    .max(MAX_DAYS, `Trip duration must be at most ${MAX_DAYS} days.`),
  startDate: z
    .string()
    .nullable()
    .optional()
    .transform((val) => (val ? val.trim() : null))
    .refine(
      (val) => val === null || isValidCalendarDate(val),
      "Start date must be a valid YYYY-MM-DD date.",
    )
    .refine(
      (val) => val === null || isNotBeforeYesterdayUtc(val),
      "Start date cannot be in the past.",
    ),
  travelers: z.enum(TRAVELER_VALUES),
  budget: z.enum(BUDGET_VALUES),
  pace: z.enum(PACE_VALUES),
  interests: z.array(z.enum(INTEREST_OPTIONS)).max(INTEREST_OPTIONS.length),
  notes: z
    .string()
    .max(500, "Notes must be 500 characters or fewer.")
    .optional()
    .transform((val) => (val ?? "").trim()),
});

export const ItinerarySlotSchema = z.object({
  time: z.string().trim().min(1).max(40),
  title: z.string().trim().min(1).max(120),
  detail: z.string().trim().min(1).max(400),
  neighborhood: z
    .string()
    .trim()
    .max(80)
    .nullable()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
  estimatedCostUsd: z
    .number()
    .finite()
    .min(0)
    .max(100000)
    .nullable()
    .optional()
    .transform((val) =>
      typeof val === "number" ? Math.round(val) : undefined,
    ),
});

export const ItineraryDaySchema = z.object({
  dayNumber: z.number().int().min(1).max(MAX_DAYS),
  theme: z.string().trim().min(1).max(120),
  summary: z
    .string()
    .trim()
    .max(240)
    .nullable()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
  slots: z.array(ItinerarySlotSchema).min(1).max(6),
});

export const GeneratedItinerarySchema = z.object({
  title: z.string().trim().min(1).max(120),
  summary: z.string().trim().min(1).max(400),
  days: z.array(ItineraryDaySchema).min(MIN_DAYS).max(MAX_DAYS),
});

export function validateItineraryMatchesRequest(
  itinerary: z.infer<typeof GeneratedItinerarySchema>,
  expectedDays: number,
): boolean {
  if (itinerary.days.length !== expectedDays) {
    return false;
  }
  return itinerary.days.every((day, index) => day.dayNumber === index + 1);
}
