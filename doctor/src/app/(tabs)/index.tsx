import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  BeachIcon,
  CitiesIcon,
  FoodIcon,
  MountainsIcon,
  RoadTripsIcon,
  SearchSparkleIcon,
  SparkleIcon,
  StarIcon,
} from "@/components/home-icons";

const kyotoImage = require("@/assets/images/home-img-1.png");
const amalfiImage = require("@/assets/images/home-img-2.png");
const patagoniaImage = require("@/assets/images/home-img-3.png");
const swissAlpsImage = require("@/assets/images/home-img-4.png");

const CATEGORIES = [
  {
    id: "beach",
    label: "Beach",
    interest: "Beach",
    bg: "#DCEEF8",
    Icon: BeachIcon,
  },
  {
    id: "cities",
    label: "Cities",
    interest: "Culture",
    bg: "#E4E6F9",
    Icon: CitiesIcon,
  },
  {
    id: "mountains",
    label: "Mountains",
    interest: "Nature",
    bg: "#D9F2E4",
    Icon: MountainsIcon,
  },
  {
    id: "food",
    label: "Food",
    interest: "Food",
    bg: "#FCE5D2",
    Icon: FoodIcon,
  },
  {
    id: "road-trips",
    label: "Road Trips",
    interest: "Road Trip",
    bg: "#E2E6F7",
    Icon: RoadTripsIcon,
  },
];

const FEATURED_DESTINATIONS = [
  {
    id: "kyoto",
    title: "Kyoto, Japan",
    rating: "4.9",
    subtitle: "Cultural Capital",
    badge: "AI Recommended",
    image: kyotoImage,
  },
  {
    id: "swiss-alps",
    title: "Swiss Alps",
    rating: "4.8",
    subtitle: "Scenic Peaks",
    badge: "AI Recommended",
    image: swissAlpsImage,
  },
];

const CURATED_RECOMMENDATIONS = [
  {
    id: "amalfi",
    title: "Amalfi Coast",
    rating: null,
    image: amalfiImage,
  },
  {
    id: "patagonia",
    title: "Patagonia",
    rating: "4.8",
    image: patagoniaImage,
  },
  {
    id: "alps-mini",
    title: "Swiss Alps",
    rating: null,
    image: swissAlpsImage,
  },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");

  const openPlanner = () => {
    router.push("/(tabs)/planner");
  };

  const submitSearch = () => {
    const query = searchQuery.trim();
    if (query) {
      router.push({
        pathname: "/(tabs)/planner",
        params: { destination: query },
      });
      return;
    }
    router.push("/(tabs)/planner");
  };

  return (
    <View className="flex-1 bg-[#FAFAF8]">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: Math.max(insets.top + 14, 24),
          paddingBottom: Math.max(insets.bottom + 24, 32),
        }}
      >
        {/* Gradient-bordered AI Search Bar */}
        <View className="px-[20px]">
          <LinearGradient
            colors={["#C4B5FD", "#DDD6FE", "#93C5FD"]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.searchGradientBorder}
          >
            <View className="h-[48px] flex-row items-center rounded-full bg-[#FFFFFF] px-[16px]">
              <SearchSparkleIcon size={20} color="#8B5CF6" />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder={'Ask Roamly AI: “Find a 5-day trip to…”'}
                placeholderTextColor="#5B616A"
                onSubmitEditing={submitSearch}
                returnKeyType="search"
                className="ml-[10px] flex-1 text-[15px] text-[#1F1F1F]"
              />
            </View>
          </LinearGradient>
        </View>

        {/* 5 Category Chips */}
        <View className="mt-[22px] flex-row items-start justify-between px-[16px]">
          {CATEGORIES.map(({ id, label, interest, bg, Icon }) => (
            <Pressable
              key={id}
              onPress={() =>
                router.push({
                  pathname: "/(tabs)/planner",
                  params: { interest, interestKey: String(Date.now()) },
                })
              }
              accessibilityRole="button"
              accessibilityLabel={label}
              className="w-[68px] items-center active:opacity-75"
            >
              <View
                className="h-[56px] w-[56px] items-center justify-center rounded-full"
                style={{ backgroundColor: bg }}
              >
                <Icon size={25} />
              </View>
              <Text
                numberOfLines={1}
                className="mt-[7px] text-center text-[12px] font-medium text-[#1F1F1F]"
              >
                {label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Featured Hero Carousel */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={324}
          contentContainerStyle={styles.heroCarousel}
        >
          {FEATURED_DESTINATIONS.map((item) => (
            <Pressable
              key={item.id}
              onPress={openPlanner}
              accessibilityRole="button"
              accessibilityLabel={item.title}
              style={styles.heroCard}
              className="active:opacity-95"
            >
              <Image
                source={item.image}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
              />
              <LinearGradient
                colors={[
                  "rgba(0,0,0,0)",
                  "rgba(0,0,0,0.08)",
                  "rgba(0,0,0,0.68)",
                ]}
                locations={[0, 0.5, 1]}
                style={StyleSheet.absoluteFill}
              />

              {/* AI Recommended Pill */}
              <View style={styles.aiBadge}>
                <SparkleIcon size={13} color="#FFFFFF" />
                <Text className="ml-[5px] text-[12.5px] font-medium text-[#FFFFFF]">
                  {item.badge}
                </Text>
              </View>

              {/* Bottom Left Caption */}
              <View style={styles.heroCaption}>
                <Text className="text-[24px] font-bold tracking-[-0.4px] text-[#FFFFFF]">
                  {item.title}
                </Text>
                <View className="mt-[3px] flex-row items-center">
                  <StarIcon size={13} color="#FBBF24" />
                  <Text className="ml-[4px] text-[14px] font-semibold text-[#FBBF24]">
                    {item.rating}
                  </Text>
                  <Text className="mx-[6px] text-[13px] text-[#E5E7EB]">•</Text>
                  <Text className="text-[14px] font-normal text-[#F3F4F6]">
                    {item.subtitle}
                  </Text>
                </View>
              </View>
            </Pressable>
          ))}
        </ScrollView>

        {/* Personalized Curated Recommendations */}
        <Text className="mt-[26px] px-[20px] text-[18.5px] font-bold tracking-[-0.3px] text-[#1C1C1E]">
          Personalized Curated Recommendations
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.curatedCarousel}
        >
          {CURATED_RECOMMENDATIONS.map((item) => (
            <Pressable
              key={item.id}
              onPress={openPlanner}
              accessibilityRole="button"
              accessibilityLabel={item.title}
              style={styles.curatedCard}
              className="active:opacity-90"
            >
              <Image
                source={item.image}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
              />
              {item.rating ? (
                <View style={styles.ratingBadge}>
                  <StarIcon size={11} color="#1F1F1F" />
                  <Text className="ml-[3px] text-[12px] font-semibold text-[#1F1F1F]">
                    {item.rating}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          ))}
        </ScrollView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  searchGradientBorder: {
    borderRadius: 999,
    padding: 2,
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  heroCarousel: {
    paddingHorizontal: 20,
    paddingTop: 22,
    gap: 12,
  },
  heroCard: {
    width: 312,
    height: 280,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#E5E7EB",
    justifyContent: "space-between",
  },
  aiBadge: {
    position: "absolute",
    top: 14,
    right: 14,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(52, 65, 85, 0.72)",
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  heroCaption: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 16,
  },
  curatedCarousel: {
    paddingHorizontal: 20,
    paddingTop: 14,
    gap: 12,
  },
  curatedCard: {
    width: 132,
    height: 176,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#E5E7EB",
  },
  ratingBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FACC15",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
});
