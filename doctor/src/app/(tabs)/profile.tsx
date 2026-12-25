import { useAuth, useUser } from "@clerk/expo";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { signOut } = useAuth();
  const { user } = useUser();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const email = user?.primaryEmailAddress?.emailAddress ?? null;
  const displayName = user?.fullName ?? user?.firstName ?? null;

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    setErrorMessage(null);
    try {
      await signOut();
      router.replace("/");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not sign out."
      );
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <View
      className="flex-1 items-center justify-center bg-[#FAFAF8] px-[28px]"
      style={{
        paddingTop: Math.max(insets.top + 20, 32),
        paddingBottom: Math.max(insets.bottom + 20, 32),
      }}
    >
      <Text className="text-[22px] font-bold text-[#1F1F1F]">Profile</Text>
      <Text className="mt-[10px] text-[15px] text-[#4A4E54]">
        {displayName ?? "Signed in user"}
      </Text>
      {email ? (
        <Text className="mt-[4px] text-[14px] text-[#8A8A8A]">{email}</Text>
      ) : null}

      {errorMessage ? (
        <Text className="mt-[12px] text-center text-[13px] text-[#991B1B]">
          {errorMessage}
        </Text>
      ) : null}

      <Pressable
        onPress={handleSignOut}
        disabled={isSigningOut}
        accessibilityRole="button"
        accessibilityLabel="Sign Out"
        className="mt-[28px] h-[52px] w-full items-center justify-center rounded-[13px] bg-[#0B0C0D] active:opacity-85"
      >
        {isSigningOut ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <Text className="text-[16px] font-semibold text-[#FFFFFF]">
            Sign Out
          </Text>
        )}
      </Pressable>
    </View>
  );
}
