import { useLocalSearchParams } from "expo-router";
import { type ComponentRef, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SparkleIcon } from "@/components/home-icons";
import {
  CalendarOutlineIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  MapPinIcon,
  UsersIcon,
  WalletIcon,
} from "@/components/planner-icons";
import { apiFetch } from "@/lib/api";
import {
  type BudgetOption,
  DAY_OPTIONS,
  type GenerateTripResponse,
  type GeneratedItinerary,
  INTEREST_OPTIONS,
  type InterestOption,
  MAX_DAYS,
  MIN_DAYS,
  type PaceOption,
  type TravelerOption,
} from "@/lib/trip-types";

type ActiveSheet = "duration" | "date" | "travelers" | "budget" | "pace" | null;

const TRAVELER_OPTIONS: { value: TravelerOption; hint: string }[] = [
  { value: "Solo", hint: "Independent pace & flexible stops" },
  { value: "Couple", hint: "Scenic walks & memorable dining" },
  { value: "Family", hint: "Kid-friendly & comfortable timing" },
  { value: "Friends", hint: "Social spots & shared adventures" },
];

const BUDGET_OPTIONS: { value: BudgetOption; hint: string }[] = [
  { value: "Budget", hint: "Local eateries, transit & value stays" },
  { value: "Moderate", hint: "Comfortable stays & curated highlights" },
  { value: "Luxury", hint: "Boutique stays, fine dining & private rides" },
];

const PACE_OPTIONS: { value: PaceOption; hint: string }[] = [
  { value: "Relaxed", hint: "2 core stops per day with long breaks" },
  { value: "Balanced", hint: "3 well-spaced highlights per day" },
  { value: "Packed", hint: "4 lively stops from morning to evening" },
];

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const MONTHS_FULL = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatDate(date: Date): string {
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDays(date: Date, count: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + count);
}

function isValidGeneratedItinerary(
  value: unknown,
  expectedDays: number,
): value is GeneratedItinerary {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<GeneratedItinerary>;
  if (
    typeof candidate.title !== "string" ||
    typeof candidate.summary !== "string" ||
    !Array.isArray(candidate.days) ||
    candidate.days.length !== expectedDays
  ) {
    return false;
  }
  return candidate.days.every((day, idx) => {
    if (!day || typeof day !== "object") return false;
    return (
      day.dayNumber === idx + 1 &&
      typeof day.theme === "string" &&
      Array.isArray(day.slots) &&
      day.slots.length > 0 &&
      day.slots.every(
        (slot) =>
          slot &&
          typeof slot === "object" &&
          typeof slot.time === "string" &&
          typeof slot.title === "string" &&
          typeof slot.detail === "string",
      )
    );
  });
}

export default function PlannerScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    destination?: string;
    interest?: string;
    interestKey?: string;
  }>();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastInterestKeyRef = useRef<string | null>(null);

  const today = useMemo(() => startOfDay(new Date()), []);

  const [destination, setDestination] = useState("");
  const [destinationError, setDestinationError] = useState<string | null>(null);
  const [days, setDays] = useState(7);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [travelers, setTravelers] = useState<TravelerOption>("Couple");
  const [budget, setBudget] = useState<BudgetOption>("Moderate");
  const [pace, setPace] = useState<PaceOption>("Balanced");
  const [interests, setInterests] = useState<InterestOption[]>([
    "Food",
    "Temples",
    "Hidden Gems",
  ]);
  const [notes, setNotes] = useState("");

  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const [calendarMonth, setCalendarMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [itinerary, setItinerary] = useState<GeneratedItinerary | null>(null);

  useEffect(() => {
    const incoming =
      typeof params.destination === "string" ? params.destination.trim() : "";
    if (incoming) {
      setDestination(incoming);
      setDestinationError(null);
      setRequestError(null);
      setItinerary(null);
    }
  }, [params.destination]);

  useEffect(() => {
    const incomingInterest =
      typeof params.interest === "string" ? params.interest : "";
    const key =
      typeof params.interestKey === "string"
        ? params.interestKey
        : incomingInterest;
    if (
      !incomingInterest ||
      !key ||
      lastInterestKeyRef.current === key ||
      !INTEREST_OPTIONS.includes(incomingInterest as InterestOption)
    ) {
      return;
    }
    lastInterestKeyRef.current = key;
    setInterests([incomingInterest as InterestOption]);
    setRequestError(null);
    setItinerary(null);
  }, [params.interest, params.interestKey]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const toggleInterest = (item: InterestOption) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
  };

  const openDateSheet = () => {
    Keyboard.dismiss();
    const base = startDate ?? today;
    setCalendarMonth(new Date(base.getFullYear(), base.getMonth(), 1));
    setActiveSheet("date");
  };

  const canGoPrevMonth =
    calendarMonth.getFullYear() > today.getFullYear() ||
    (calendarMonth.getFullYear() === today.getFullYear() &&
      calendarMonth.getMonth() > today.getMonth());

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (Date | null)[] = [];
    for (let i = 0; i < firstWeekday; i += 1) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push(new Date(year, month, d));
    }
    return cells;
  }, [calendarMonth]);

  const handleCancel = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsGenerating(false);
    setRequestError(null);
  };

  const handleGenerate = async () => {
    Keyboard.dismiss();
    const trimmed = destination.trim();
    if (!trimmed) {
      setDestinationError("Please enter a destination first.");
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setDestinationError(null);
    setRequestError(null);
    setIsGenerating(true);

    try {
      const response = await apiFetch("/api/trips/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          destination: trimmed,
          days,
          startDate: startDate ? toIsoDate(startDate) : null,
          travelers,
          budget,
          pace,
          interests,
          notes: notes.trim(),
        }),
        signal: controller.signal,
      });

      const payload = (await response.json().catch(() => null)) as
        | (Partial<GenerateTripResponse> & { error?: string })
        | null;

      if (!response.ok) {
        throw new Error(
          payload?.error ||
            "Could not reach the trip generator. Make sure npx expo start is running.",
        );
      }

      if (!payload || !isValidGeneratedItinerary(payload.itinerary, days)) {
        throw new Error(
          "Received an unexpected itinerary format. Please try again.",
        );
      }

      setItinerary(payload.itinerary);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } catch (error) {
      if (
        controller.signal.aborted ||
        (error instanceof Error && error.name === "AbortError")
      ) {
        return;
      }

      const fallbackMessage =
        error instanceof Error && error.message
          ? error.message
          : "Network error. Check that your phone and computer are on the same network.";

      const friendlyMessage = /Network request failed/i.test(fallbackMessage)
        ? "Could not reach your computer's Expo server. Keep npx expo start running and check your Wi-Fi connection."
        : fallbackMessage;

      setRequestError(friendlyMessage);
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsGenerating(false);
      }
    }
  };

  const bottomPadding = Math.max(insets.bottom + 48, 64);

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-[#FAFAF8]"
      style={{ paddingTop: insets.top }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: 18,
          paddingBottom: bottomPadding,
          paddingHorizontal: 20,
        }}
      >
        {itinerary ? (
          <View>
            {/* AI Label & Header */}
            <View className="flex-row items-center">
              <View className="flex-row items-center rounded-full border border-[#BFDBFE] bg-[#E3EEFF] px-[10px] py-[4px]">
                <SparkleIcon size={12} color="#1D4ED8" />
                <Text className="ml-[4px] text-[11.5px] font-semibold text-[#1D4ED8]">
                  AI ITINERARY
                </Text>
              </View>
            </View>

            <Text className="mt-[10px] text-[26px] font-bold tracking-[-0.5px] text-[#111827]">
              {itinerary.title}
            </Text>
            <Text className="mt-[4px] text-[14px] text-[#6B7280]">
              {days} Days
              {startDate ? ` · Starts ${formatDate(startDate)}` : ""} ·{" "}
              {travelers} · {budget} · {pace}
            </Text>
            <Text className="mt-[8px] text-[14px] leading-[20px] text-[#374151]">
              {itinerary.summary}
            </Text>

            <View className="mt-[12px] rounded-[12px] border border-[#FDE68A] bg-[#FFFBEB] px-[14px] py-[11px]">
              <Text className="text-[12.5px] leading-[18px] text-[#92400E]">
                Please check opening hours, ticket prices, and local conditions
                before visiting — AI-generated details can change.
              </Text>
            </View>

            {interests.length > 0 ? (
              <View className="mt-[14px] flex-row flex-wrap gap-[8px]">
                {interests.map((item) => (
                  <View
                    key={item}
                    className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-[12px] py-[5px]"
                  >
                    <Text className="text-[12.5px] font-medium text-[#1D4ED8]">
                      {item}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            {notes.trim() ? (
              <View className="mt-[14px] rounded-[12px] border border-[#E5E9F0] bg-[#FFFFFF] px-[14px] py-[12px]">
                <Text className="text-[12px] font-semibold text-[#64748B]">
                  Your Notes
                </Text>
                <Text className="mt-[4px] text-[14px] leading-[20px] text-[#1F1F1F]">
                  {notes.trim()}
                </Text>
              </View>
            ) : null}

            {/* Inline Error & Retry on Regenerate */}
            {requestError ? (
              <View className="mt-[14px] rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-[14px] py-[12px]">
                <Text className="text-[13.5px] leading-[19px] text-[#991B1B]">
                  {requestError}
                </Text>
                <Pressable
                  onPress={handleGenerate}
                  accessibilityRole="button"
                  className="mt-[10px] self-start rounded-[8px] bg-[#DC2626] px-[14px] py-[7px] active:opacity-85"
                >
                  <Text className="text-[13px] font-semibold text-[#FFFFFF]">
                    Retry
                  </Text>
                </Pressable>
              </View>
            ) : null}

            {/* Day-by-Day Cards */}
            <View className="mt-[18px] gap-[12px]">
              {itinerary.days.map((day) => {
                const dateLabel = startDate
                  ? formatDate(addDays(startDate, day.dayNumber - 1))
                  : null;
                return (
                  <View
                    key={day.dayNumber}
                    className="rounded-[14px] border border-[#E2E6EC] bg-[#FFFFFF] p-[16px]"
                  >
                    <Text className="text-[15.5px] font-bold text-[#111827]">
                      Day {day.dayNumber}: {day.theme}
                    </Text>
                    {dateLabel ? (
                      <Text className="mt-[2px] text-[12.5px] text-[#64748B]">
                        {dateLabel}
                      </Text>
                    ) : null}
                    {day.summary ? (
                      <Text className="mt-[6px] text-[13px] leading-[18px] text-[#6B7280]">
                        {day.summary}
                      </Text>
                    ) : null}

                    <View className="mt-[12px] gap-[10px]">
                      {day.slots.map((slot, slotIndex) => (
                        <View
                          key={`${day.dayNumber}-${slot.time}-${slotIndex}`}
                          className="border-l-2 border-[#3A86FF] pl-[12px]"
                        >
                          <View className="flex-row flex-wrap items-center gap-x-[8px]">
                            <Text className="text-[11.5px] font-semibold uppercase tracking-[0.4px] text-[#3A86FF]">
                              {slot.time}
                            </Text>
                            {slot.neighborhood ? (
                              <Text className="text-[11.5px] text-[#64748B]">
                                · {slot.neighborhood}
                              </Text>
                            ) : null}
                            {typeof slot.estimatedCostUsd === "number" ? (
                              <Text className="text-[11.5px] text-[#64748B]">
                                ·{" "}
                                {slot.estimatedCostUsd === 0
                                  ? "Free"
                                  : `~$${slot.estimatedCostUsd}`}
                              </Text>
                            ) : null}
                          </View>
                          <Text className="mt-[2px] text-[14px] font-semibold text-[#1F1F1F]">
                            {slot.title}
                          </Text>
                          <Text className="mt-[2px] text-[13px] leading-[18px] text-[#64748B]">
                            {slot.detail}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                );
              })}
            </View>

            {/* Result Actions */}
            <View className="mt-[22px] gap-[10px]">
              <Pressable
                onPress={() => {
                  handleCancel();
                  setItinerary(null);
                  scrollRef.current?.scrollTo({ y: 0, animated: true });
                }}
                accessibilityRole="button"
                style={styles.primaryButton}
                className="h-[52px] flex-row items-center justify-center rounded-[13px] bg-[#3A86FF] active:opacity-90"
              >
                <Text className="text-[16px] font-semibold text-[#FFFFFF]">
                  Edit Preferences
                </Text>
              </Pressable>

              {isGenerating ? (
                <Pressable
                  onPress={handleCancel}
                  accessibilityRole="button"
                  className="h-[48px] flex-row items-center justify-center rounded-[13px] border border-[#D7DCE3] bg-[#FFFFFF] active:opacity-80"
                >
                  <ActivityIndicator size="small" color="#3A86FF" />
                  <Text className="ml-[10px] text-[15px] font-semibold text-[#374151]">
                    Cancel Regenerate
                  </Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={handleGenerate}
                  accessibilityRole="button"
                  className="h-[48px] flex-row items-center justify-center rounded-[13px] border border-[#D7DCE3] bg-[#FFFFFF] active:opacity-80"
                >
                  <Text className="text-[15px] font-semibold text-[#1F1F1F]">
                    Regenerate Itinerary
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
        ) : (
          <View>
            {/* Header */}
            <Text className="text-[28px] font-bold tracking-[-0.5px] text-[#111827]">
              Create with Roamly AI
            </Text>
            <Text className="mt-[6px] text-[14.5px] leading-[20px] text-[#7A818A]">
              Set your preferences to generate your custom itinerary
            </Text>

            {/* Destination */}
            <Text className="mt-[22px] text-[15px] font-semibold text-[#1F1F1F]">
              Destination
            </Text>
            <View
              className={`mt-[8px] h-[52px] flex-row items-center rounded-[12px] border bg-[#FFFFFF] px-[14px] ${
                destinationError ? "border-[#DC2626]" : "border-[#D7DCE3]"
              }`}
            >
              <MapPinIcon size={20} color="#64748B" />
              <TextInput
                value={destination}
                onChangeText={(text) => {
                  setDestination(text);
                  if (destinationError && text.trim()) {
                    setDestinationError(null);
                  }
                }}
                placeholder="Tokyo & Kyoto, Japan"
                placeholderTextColor="#9CA3AF"
                returnKeyType="done"
                className="ml-[11px] flex-1 text-[15.5px] text-[#1F1F1F]"
              />
              {destination.length > 0 ? (
                <Pressable
                  onPress={() => setDestination("")}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Clear destination"
                >
                  <CloseIcon size={16} color="#9CA3AF" />
                </Pressable>
              ) : null}
            </View>
            {destinationError ? (
              <Text className="mt-[5px] text-[12.5px] text-[#DC2626]">
                {destinationError}
              </Text>
            ) : null}

            {/* Trip Duration & Optional Start Date */}
            <Text className="mt-[18px] text-[15px] font-semibold text-[#1F1F1F]">
              Trip Duration
            </Text>
            <View className="mt-[8px] h-[52px] flex-row items-center overflow-hidden rounded-[12px] border border-[#D7DCE3] bg-[#FFFFFF]">
              <Pressable
                onPress={() => {
                  Keyboard.dismiss();
                  setActiveSheet("duration");
                }}
                accessibilityRole="button"
                accessibilityLabel="Select trip duration"
                className="h-full flex-1 flex-row items-center justify-between border-r border-[#E2E6EC] px-[16px] active:bg-[#F3F4F6]"
              >
                <Text className="text-[15.5px] text-[#1F1F1F]">
                  {days} Days
                </Text>
              </Pressable>

              <Pressable
                onPress={openDateSheet}
                accessibilityRole="button"
                accessibilityLabel="Select optional start date"
                className="h-full flex-1 flex-row items-center justify-between px-[16px] active:bg-[#F3F4F6]"
              >
                <Text
                  numberOfLines={1}
                  className={`mr-[6px] flex-1 text-[15.5px] ${
                    startDate ? "text-[#1F1F1F]" : "text-[#9CA3AF]"
                  }`}
                >
                  {startDate ? formatDate(startDate) : "Optional date"}
                </Text>
                <CalendarOutlineIcon size={19} color="#64748B" />
              </Pressable>
            </View>

            {/* Travel Companions */}
            <Text className="mt-[18px] text-[15px] font-semibold text-[#1F1F1F]">
              Travel Companions
            </Text>
            <Pressable
              onPress={() => {
                Keyboard.dismiss();
                setActiveSheet("travelers");
              }}
              accessibilityRole="button"
              accessibilityLabel="Select travel companions"
              className="mt-[8px] h-[52px] flex-row items-center rounded-[12px] border border-[#D7DCE3] bg-[#FFFFFF] px-[14px] active:bg-[#F3F4F6]"
            >
              <UsersIcon size={20} color="#64748B" />
              <Text className="ml-[11px] flex-1 text-[15.5px] text-[#1F1F1F]">
                {travelers}
              </Text>
              <ChevronRightIcon size={18} color="#7B8494" />
            </Pressable>

            {/* Budget */}
            <Text className="mt-[18px] text-[15px] font-semibold text-[#1F1F1F]">
              Budget
            </Text>
            <Pressable
              onPress={() => {
                Keyboard.dismiss();
                setActiveSheet("budget");
              }}
              accessibilityRole="button"
              accessibilityLabel="Select budget"
              className="mt-[8px] h-[52px] flex-row items-center rounded-[12px] border border-[#D7DCE3] bg-[#FFFFFF] px-[14px] active:bg-[#F3F4F6]"
            >
              <WalletIcon size={20} color="#64748B" />
              <Text className="ml-[11px] flex-1 text-[15.5px] text-[#1F1F1F]">
                {budget}
              </Text>
              <ChevronRightIcon size={18} color="#7B8494" />
            </Pressable>

            {/* Pace */}
            <Text className="mt-[18px] text-[15px] font-semibold text-[#1F1F1F]">
              Pace
            </Text>
            <Pressable
              onPress={() => {
                Keyboard.dismiss();
                setActiveSheet("pace");
              }}
              accessibilityRole="button"
              accessibilityLabel="Select pace"
              className="mt-[8px] h-[52px] flex-row items-center rounded-[12px] border border-[#D7DCE3] bg-[#FFFFFF] px-[14px] active:bg-[#F3F4F6]"
            >
              <CalendarOutlineIcon size={20} color="#64748B" />
              <Text className="ml-[11px] flex-1 text-[15.5px] text-[#1F1F1F]">
                {pace}
              </Text>
              <ChevronDownIcon size={18} color="#7B8494" />
            </Pressable>

            {/* Interests */}
            <Text className="mt-[18px] text-[15px] font-semibold text-[#1F1F1F]">
              Interests
            </Text>
            <View className="mt-[10px] flex-row flex-wrap gap-[9px]">
              {INTEREST_OPTIONS.map((item) => {
                const selected = interests.includes(item);
                return (
                  <Pressable
                    key={item}
                    onPress={() => toggleInterest(item)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    className={`flex-row items-center rounded-full border px-[15px] py-[8px] active:opacity-80 ${
                      selected
                        ? "border-[#3A86FF] bg-[#E3EEFF]"
                        : "border-[#CBD5E1] bg-[#FFFFFF]"
                    }`}
                  >
                    {selected ? (
                      <View className="mr-[6px]">
                        <CheckIcon size={13} color="#2563EB" />
                      </View>
                    ) : null}
                    <Text
                      className={`text-[14.5px] ${
                        selected
                          ? "font-semibold text-[#1D4ED8]"
                          : "font-normal text-[#1F1F1F]"
                      }`}
                    >
                      {item}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Optional Notes */}
            <View className="mt-[20px] flex-row items-baseline">
              <Text className="text-[15px] font-semibold text-[#1F1F1F]">
                Notes
              </Text>
              <Text className="ml-[6px] text-[13px] text-[#8A8F98]">
                (Optional)
              </Text>
            </View>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              placeholder="Dietary needs, must-see spots, accessibility..."
              placeholderTextColor="#9CA3AF"
              style={styles.notesInput}
              className="mt-[8px] rounded-[12px] border border-[#D7DCE3] bg-[#FFFFFF] px-[14px] py-[12px] text-[15px] leading-[21px] text-[#1F1F1F]"
            />

            {/* Error Banner with Retry */}
            {requestError ? (
              <View className="mt-[16px] rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-[14px] py-[12px]">
                <Text className="text-[13.5px] leading-[19px] text-[#991B1B]">
                  {requestError}
                </Text>
                <Pressable
                  onPress={handleGenerate}
                  accessibilityRole="button"
                  className="mt-[10px] self-start rounded-[8px] bg-[#DC2626] px-[14px] py-[7px] active:opacity-85"
                >
                  <Text className="text-[13px] font-semibold text-[#FFFFFF]">
                    Retry
                  </Text>
                </Pressable>
              </View>
            ) : null}

            {/* Generate My Trip CTA */}
            <Pressable
              onPress={handleGenerate}
              disabled={isGenerating}
              accessibilityRole="button"
              style={styles.primaryButton}
              className={`mt-[22px] h-[52px] flex-row items-center justify-center rounded-[13px] bg-[#3A86FF] active:opacity-90 ${
                isGenerating ? "opacity-85" : ""
              }`}
            >
              {isGenerating ? (
                <>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text className="ml-[10px] text-[16px] font-semibold text-[#FFFFFF]">
                    Planning your trip…
                  </Text>
                </>
              ) : (
                <>
                  <SparkleIcon size={18} color="#FFFFFF" />
                  <Text className="ml-[8px] text-[16px] font-semibold text-[#FFFFFF]">
                    Generate My Trip
                  </Text>
                </>
              )}
            </Pressable>

            {/* Cancel action while generating */}
            {isGenerating ? (
              <View className="mt-[10px] flex-row items-center justify-between rounded-[12px] border border-[#E2E6EC] bg-[#FFFFFF] px-[14px] py-[10px]">
                <Text
                  numberOfLines={1}
                  className="mr-[10px] flex-1 text-[13px] text-[#64748B]"
                >
                  Building your {days}-day itinerary for {destination.trim()}…
                </Text>
                <Pressable
                  onPress={handleCancel}
                  accessibilityRole="button"
                  className="rounded-[8px] border border-[#D7DCE3] bg-[#F8FAFC] px-[12px] py-[6px] active:opacity-80"
                >
                  <Text className="text-[13px] font-semibold text-[#374151]">
                    Cancel
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>

      {/* Duration Picker Modal (3 to 14 days) */}
      <Modal
        visible={activeSheet === "duration"}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveSheet(null)}
      >
        <Pressable
          className="flex-1 justify-end bg-black/40"
          onPress={() => setActiveSheet(null)}
        >
          <Pressable
            className="rounded-t-[20px] bg-[#FFFFFF] px-[20px] pb-[28px] pt-[18px]"
            onPress={() => {}}
          >
            <View className="flex-row items-center justify-between">
              <Text className="text-[18px] font-bold text-[#111827]">
                Trip Duration
              </Text>
              <Pressable
                onPress={() => setActiveSheet(null)}
                hitSlop={10}
                accessibilityRole="button"
              >
                <CloseIcon size={20} color="#64748B" />
              </Pressable>
            </View>
            <Text className="mt-[4px] text-[13.5px] text-[#7A818A]">
              Choose between 3 and 14 days
            </Text>

            {/* Stepper */}
            <View className="mt-[16px] flex-row items-center justify-between rounded-[12px] border border-[#E2E6EC] bg-[#FAFAF8] px-[14px] py-[10px]">
              <Pressable
                onPress={() => setDays((d) => Math.max(MIN_DAYS, d - 1))}
                disabled={days <= MIN_DAYS}
                accessibilityRole="button"
                accessibilityLabel="Decrease days"
                className={`h-[38px] w-[38px] items-center justify-center rounded-full border border-[#D7DCE3] bg-[#FFFFFF] ${
                  days <= MIN_DAYS ? "opacity-40" : ""
                }`}
              >
                <Text className="text-[20px] font-semibold text-[#1F1F1F]">
                  −
                </Text>
              </Pressable>
              <Text className="text-[18px] font-bold text-[#111827]">
                {days} Days
              </Text>
              <Pressable
                onPress={() => setDays((d) => Math.min(MAX_DAYS, d + 1))}
                disabled={days >= MAX_DAYS}
                accessibilityRole="button"
                accessibilityLabel="Increase days"
                className={`h-[38px] w-[38px] items-center justify-center rounded-full border border-[#D7DCE3] bg-[#FFFFFF] ${
                  days >= MAX_DAYS ? "opacity-40" : ""
                }`}
              >
                <Text className="text-[20px] font-semibold text-[#1F1F1F]">
                  +
                </Text>
              </Pressable>
            </View>

            {/* Quick Select Grid */}
            <View className="mt-[14px] flex-row flex-wrap gap-[8px]">
              {DAY_OPTIONS.map((num) => {
                const selected = num === days;
                return (
                  <Pressable
                    key={num}
                    onPress={() => {
                      setDays(num);
                      setActiveSheet(null);
                    }}
                    className={`w-[22.5%] flex-grow items-center rounded-[10px] border py-[10px] ${
                      selected
                        ? "border-[#3A86FF] bg-[#E3EEFF]"
                        : "border-[#E2E6EC] bg-[#FFFFFF]"
                    }`}
                  >
                    <Text
                      className={`text-[14px] ${
                        selected
                          ? "font-bold text-[#1D4ED8]"
                          : "font-medium text-[#1F1F1F]"
                      }`}
                    >
                      {num}d
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Optional Start Date Calendar Modal (No Past Dates) */}
      <Modal
        visible={activeSheet === "date"}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveSheet(null)}
      >
        <Pressable
          className="flex-1 justify-end bg-black/40"
          onPress={() => setActiveSheet(null)}
        >
          <Pressable
            className="rounded-t-[20px] bg-[#FFFFFF] px-[20px] pb-[28px] pt-[18px]"
            onPress={() => {}}
          >
            <View className="flex-row items-center justify-between">
              <Text className="text-[18px] font-bold text-[#111827]">
                Start Date (Optional)
              </Text>
              <Pressable
                onPress={() => setActiveSheet(null)}
                hitSlop={10}
                accessibilityRole="button"
              >
                <CloseIcon size={20} color="#64748B" />
              </Pressable>
            </View>

            {/* Month Switcher */}
            <View className="mt-[16px] flex-row items-center justify-between px-[4px]">
              <Pressable
                onPress={() =>
                  setCalendarMonth(
                    (m) => new Date(m.getFullYear(), m.getMonth() - 1, 1),
                  )
                }
                disabled={!canGoPrevMonth}
                hitSlop={8}
                className={`h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E2E6EC] ${
                  canGoPrevMonth ? "bg-[#FFFFFF]" : "bg-[#F3F4F6] opacity-40"
                }`}
              >
                <ChevronLeftIcon size={18} color="#334155" />
              </Pressable>

              <Text className="text-[15.5px] font-semibold text-[#111827]">
                {MONTHS_FULL[calendarMonth.getMonth()]}{" "}
                {calendarMonth.getFullYear()}
              </Text>

              <Pressable
                onPress={() =>
                  setCalendarMonth(
                    (m) => new Date(m.getFullYear(), m.getMonth() + 1, 1),
                  )
                }
                hitSlop={8}
                className="h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E2E6EC] bg-[#FFFFFF]"
              >
                <ChevronRightIcon size={18} color="#334155" />
              </Pressable>
            </View>

            {/* Weekday Header */}
            <View className="mt-[14px] flex-row">
              {WEEKDAYS.map((wd) => (
                <View key={wd} className="w-[14.28%] items-center py-[4px]">
                  <Text className="text-[12px] font-semibold text-[#8A8F98]">
                    {wd}
                  </Text>
                </View>
              ))}
            </View>

            {/* Day Grid */}
            <View className="mt-[4px] flex-row flex-wrap">
              {calendarDays.map((cell, index) => {
                if (!cell) {
                  return (
                    <View
                      key={`empty-${index}`}
                      className="h-[42px] w-[14.28%]"
                    />
                  );
                }
                const isPast = cell.getTime() < today.getTime();
                const isSelected = startDate
                  ? isSameDay(cell, startDate)
                  : false;
                const isToday = isSameDay(cell, today);

                return (
                  <View
                    key={cell.toISOString()}
                    className="h-[42px] w-[14.28%] items-center justify-center"
                  >
                    <Pressable
                      disabled={isPast}
                      onPress={() => {
                        setStartDate(cell);
                        setActiveSheet(null);
                      }}
                      className={`h-[36px] w-[36px] items-center justify-center rounded-full ${
                        isSelected
                          ? "bg-[#3A86FF]"
                          : isToday
                            ? "border border-[#3A86FF] bg-[#EFF6FF]"
                            : ""
                      }`}
                    >
                      <Text
                        className={`text-[14px] ${
                          isSelected
                            ? "font-bold text-[#FFFFFF]"
                            : isPast
                              ? "text-[#CBD5E1]"
                              : isToday
                                ? "font-semibold text-[#1D4ED8]"
                                : "font-medium text-[#1F1F1F]"
                        }`}
                      >
                        {cell.getDate()}
                      </Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>

            {/* Footer */}
            <View className="mt-[16px] flex-row items-center justify-between">
              <Pressable
                onPress={() => {
                  setStartDate(null);
                  setActiveSheet(null);
                }}
                disabled={!startDate}
                className={`rounded-[10px] px-[12px] py-[8px] ${
                  startDate ? "bg-[#F3F4F6]" : "opacity-40"
                }`}
              >
                <Text className="text-[14px] font-medium text-[#374151]">
                  Clear date
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setActiveSheet(null)}
                className="rounded-[10px] bg-[#3A86FF] px-[18px] py-[9px]"
              >
                <Text className="text-[14px] font-semibold text-[#FFFFFF]">
                  Done
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Single-Select Modal for Travelers / Budget / Pace */}
      <Modal
        visible={
          activeSheet === "travelers" ||
          activeSheet === "budget" ||
          activeSheet === "pace"
        }
        transparent
        animationType="fade"
        onRequestClose={() => setActiveSheet(null)}
      >
        <Pressable
          className="flex-1 justify-end bg-black/40"
          onPress={() => setActiveSheet(null)}
        >
          <Pressable
            className="rounded-t-[20px] bg-[#FFFFFF] px-[20px] pb-[28px] pt-[18px]"
            onPress={() => {}}
          >
            <View className="flex-row items-center justify-between">
              <Text className="text-[18px] font-bold text-[#111827]">
                {activeSheet === "travelers"
                  ? "Travel Companions"
                  : activeSheet === "budget"
                    ? "Budget"
                    : "Pace"}
              </Text>
              <Pressable
                onPress={() => setActiveSheet(null)}
                hitSlop={10}
                accessibilityRole="button"
              >
                <CloseIcon size={20} color="#64748B" />
              </Pressable>
            </View>

            <View className="mt-[14px] gap-[10px]">
              {activeSheet === "travelers"
                ? TRAVELER_OPTIONS.map((opt) => (
                    <OptionRow
                      key={opt.value}
                      label={opt.value}
                      hint={opt.hint}
                      selected={travelers === opt.value}
                      onPress={() => {
                        setTravelers(opt.value);
                        setActiveSheet(null);
                      }}
                    />
                  ))
                : activeSheet === "budget"
                  ? BUDGET_OPTIONS.map((opt) => (
                      <OptionRow
                        key={opt.value}
                        label={opt.value}
                        hint={opt.hint}
                        selected={budget === opt.value}
                        onPress={() => {
                          setBudget(opt.value);
                          setActiveSheet(null);
                        }}
                      />
                    ))
                  : PACE_OPTIONS.map((opt) => (
                      <OptionRow
                        key={opt.value}
                        label={opt.value}
                        hint={opt.hint}
                        selected={pace === opt.value}
                        onPress={() => {
                          setPace(opt.value);
                          setActiveSheet(null);
                        }}
                      />
                    ))}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}

function OptionRow({
  label,
  hint,
  selected,
  onPress,
}: {
  label: string;
  hint: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      className={`flex-row items-center justify-between rounded-[12px] border px-[14px] py-[13px] ${
        selected
          ? "border-[#3A86FF] bg-[#EFF6FF]"
          : "border-[#E2E6EC] bg-[#FFFFFF]"
      }`}
    >
      <View className="flex-1 pr-[12px]">
        <Text
          className={`text-[15.5px] font-semibold ${
            selected ? "text-[#1D4ED8]" : "text-[#1F1F1F]"
          }`}
        >
          {label}
        </Text>
        <Text className="mt-[2px] text-[13px] text-[#6B7280]">{hint}</Text>
      </View>
      <View
        className={`h-[22px] w-[22px] items-center justify-center rounded-full border ${
          selected
            ? "border-[#3A86FF] bg-[#3A86FF]"
            : "border-[#CBD5E1] bg-[#FFFFFF]"
        }`}
      >
        {selected ? <CheckIcon size={12} color="#FFFFFF" /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  notesInput: {
    minHeight: 86,
  },
  primaryButton: {
    shadowColor: "#3A86FF",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 4,
  },
});
