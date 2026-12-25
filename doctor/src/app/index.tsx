import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppleLogoIcon, GoogleLogoIcon } from "@/components/auth-icons";

const authBackground = require("@/assets/images/auth-screen-bg-img.png");

export default function AuthScreen() {
  const insets = useSafeAreaInsets();

  const handleGooglePress = () => {
    // Wired to Clerk Google OAuth in the authentication step.
  };

  const handleApplePress = () => {
    // Deferred to v2 per PLAN.md (kept visible to match auth-ui-design.png).
  };

  const handleTermsPress = () => {
    // Wired once Terms of Service URL is ready.
  };

  const handlePrivacyPress = () => {
    // Wired once Privacy Policy URL is ready.
  };

  return (
    <View className="flex-1 bg-[#FFFFFF]">
      {/* Full-bleed mountain lake background anchored from top to match reference horizon */}
      <View pointerEvents="none" style={styles.heroContainer}>
        <Image
          source={authBackground}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          contentPosition="top"
        />
        <LinearGradient
          colors={[
            "rgba(255, 255, 255, 0)",
            "rgba(255, 255, 255, 0)",
            "rgba(255, 255, 255, 0.72)",
            "rgba(255, 255, 255, 0.96)",
            "#FFFFFF",
          ]}
          locations={[0, 0.56, 0.68, 0.76, 0.84]}
          style={StyleSheet.absoluteFill}
        />
      </View>

      {/* Bottom content anchored cleanly above safe-area insets */}
      <View
        className="flex-1 justify-end px-[9.5%]"
        style={{ paddingBottom: Math.max(insets.bottom + 24, 38) }}
      >
        <View className="items-center">
          <Text className="text-center text-[34px] font-bold leading-[40px] tracking-[-0.6px] text-[#1C1C1E]">
            {"Your next adventure\nstarts here"}
          </Text>
          <Text className="mt-[12px] text-center text-[16px] font-normal leading-[22px] text-[#4A4E54]">
            Let AI build the perfect trip for you
          </Text>
        </View>

        <View className="mt-[36px] w-full gap-[14px]">
          <Pressable
            onPress={handleGooglePress}
            accessibilityRole="button"
            accessibilityLabel="Continue with Google"
            className="h-[52px] w-full flex-row items-center justify-center gap-[12px] rounded-[13px] border border-[#C8CCD1] bg-[#FFFFFF] active:opacity-85"
            style={styles.googleButtonShadow}
          >
            <GoogleLogoIcon size={20} />
            <Text className="text-[16.5px] font-semibold tracking-[-0.1px] text-[#1C1C1E]">
              Continue with Google
            </Text>
          </Pressable>

          <Pressable
            onPress={handleApplePress}
            accessibilityRole="button"
            accessibilityLabel="Continue with Apple"
            className="h-[52px] w-full flex-row items-center justify-center gap-[10px] rounded-[13px] bg-[#0B0C0D] active:opacity-85"
            style={styles.appleButtonShadow}
          >
            <AppleLogoIcon size={20} color="#FFFFFF" />
            <Text className="text-[16.5px] font-semibold tracking-[-0.1px] text-[#FFFFFF]">
              Continue with Apple
            </Text>
          </Pressable>
        </View>

        <View className="mt-[28px] flex-row items-center justify-center">
          <Pressable
            onPress={handleTermsPress}
            accessibilityRole="link"
            hitSlop={8}
            className="active:opacity-60"
          >
            <Text className="text-[13.5px] font-normal text-[#344C57]">
              Terms of Service
            </Text>
          </Pressable>
          <Text className="mx-[7px] text-[13.5px] text-[#344C57]">•</Text>
          <Pressable
            onPress={handlePrivacyPress}
            accessibilityRole="link"
            hitSlop={8}
            className="active:opacity-60"
          >
            <Text className="text-[13.5px] font-normal text-[#344C57]">
              Privacy Policy
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "78%",
  },
  googleButtonShadow: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  appleButtonShadow: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
});
