import { isClerkAPIResponseError, useAuth, useSSO, useUser } from "@clerk/expo";
import { Image } from "expo-image";
import * as Linking from "expo-linking";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppleLogoIcon, GoogleLogoIcon } from "@/components/auth-icons";

WebBrowser.maybeCompleteAuthSession();

const authBackground = require("@/assets/images/auth-screen-bg-img.png");
const hasClerkKey = Boolean(process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY);

type SSOStrategy = "oauth_google" | "oauth_apple";

function getRedirectUrl() {
  return Linking.createURL("sso-callback");
}

interface AuthViewProps {
  onGooglePress: () => void;
  onApplePress: () => void;
  busyStrategy: SSOStrategy | null;
  errorMessage: string | null;
  debugRedirectUrl: string | null;
}

function AuthScreenView({
  onGooglePress,
  onApplePress,
  busyStrategy,
  errorMessage,
  debugRedirectUrl,
}: AuthViewProps) {
  const insets = useSafeAreaInsets();
  const isBusy = busyStrategy !== null;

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
            onPress={onGooglePress}
            disabled={isBusy}
            accessibilityRole="button"
            accessibilityLabel="Continue with Google"
            className="h-[52px] w-full flex-row items-center justify-center gap-[12px] rounded-[13px] border border-[#C8CCD1] bg-[#FFFFFF] active:opacity-85"
            style={[styles.googleButtonShadow, isBusy && styles.disabledButton]}
          >
            {busyStrategy === "oauth_google" ? (
              <ActivityIndicator size="small" color="#1C1C1E" />
            ) : (
              <GoogleLogoIcon size={20} />
            )}
            <Text className="text-[16.5px] font-semibold tracking-[-0.1px] text-[#1C1C1E]">
              Continue with Google
            </Text>
          </Pressable>

          <Pressable
            onPress={onApplePress}
            disabled={isBusy}
            accessibilityRole="button"
            accessibilityLabel="Continue with Apple"
            className="h-[52px] w-full flex-row items-center justify-center gap-[10px] rounded-[13px] bg-[#0B0C0D] active:opacity-85"
            style={[styles.appleButtonShadow, isBusy && styles.disabledButton]}
          >
            {busyStrategy === "oauth_apple" ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <AppleLogoIcon size={20} color="#FFFFFF" />
            )}
            <Text className="text-[16.5px] font-semibold tracking-[-0.1px] text-[#FFFFFF]">
              Continue with Apple
            </Text>
          </Pressable>
        </View>

        {errorMessage ? (
          <View className="mt-[14px] rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2">
            <Text className="text-center text-[12.5px] leading-[18px] text-[#991B1B]">
              {errorMessage}
            </Text>
            {debugRedirectUrl ? (
              <Text
                selectable
                className="mt-1 text-center text-[11px] leading-[16px] text-[#7F1D1D]"
              >
                {`Redirect URL: ${debugRedirectUrl}`}
              </Text>
            ) : null}
          </View>
        ) : null}

        <Pressable
          onPress={() => router.push("/email-auth")}
          accessibilityRole="link"
          hitSlop={8}
          className="mt-[18px] self-center active:opacity-60"
        >
          <Text className="text-[14.5px] font-medium text-[#3A86FF]">
            Continue with Email
          </Text>
        </Pressable>

        <View className="mt-[18px] flex-row items-center justify-center">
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

function ClerkAuthScreen() {
  const insets = useSafeAreaInsets();
  const { isLoaded, isSignedIn, signOut } = useAuth();
  const { user } = useUser();
  const { startSSOFlow } = useSSO();
  const [busyStrategy, setBusyStrategy] = useState<SSOStrategy | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [debugRedirectUrl, setDebugRedirectUrl] = useState<string | null>(null);

  useEffect(() => {
    if (Platform.OS === "web") {
      return;
    }
    void WebBrowser.warmUpAsync();
    return () => {
      void WebBrowser.coolDownAsync();
    };
  }, []);

  const handleSSO = async (strategy: SSOStrategy) => {
    if (busyStrategy) {
      return;
    }

    setBusyStrategy(strategy);
    setErrorMessage(null);
    setDebugRedirectUrl(null);

    const redirectUrl = getRedirectUrl();
    if (__DEV__) {
      console.log("[Auth] Starting SSO:", strategy, "redirectUrl:", redirectUrl);
    }

    try {
      const { createdSessionId, setActive, authSessionResult } =
        await startSSOFlow({
          strategy,
          redirectUrl,
        });

      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
        return;
      }

      if (
        authSessionResult?.type === "cancel" ||
        authSessionResult?.type === "dismiss"
      ) {
        return;
      }

      setDebugRedirectUrl(redirectUrl);
      setErrorMessage(
        "Sign-in did not complete a session. Check that this Redirect URL is allowed in Clerk."
      );
    } catch (error) {
      const rawMessage = isClerkAPIResponseError(error)
        ? error.errors.map((e) => e.longMessage ?? e.message).join(" ")
        : error instanceof Error
          ? error.message
          : "Unknown sign-in error.";

      if (
        strategy === "oauth_apple" &&
        /not enabled|not configured|credential|strategy|apple|oauth/i.test(
          rawMessage
        )
      ) {
        setErrorMessage(
          "Apple Sign-In isn't configured in Clerk yet (saved for later). Try Continue with Google."
        );
      } else {
        setDebugRedirectUrl(redirectUrl);
        setErrorMessage(rawMessage);
      }
    } finally {
      setBusyStrategy(null);
    }
  };

  const handleSignOut = async () => {
    if (isSigningOut) {
      return;
    }
    setIsSigningOut(true);
    setErrorMessage(null);
    try {
      await signOut();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not sign out."
      );
    } finally {
      setIsSigningOut(false);
    }
  };

  if (isLoaded && isSignedIn) {
    const email = user?.primaryEmailAddress?.emailAddress ?? null;
    const displayName = user?.fullName ?? user?.firstName ?? null;
    const redirectUrl = getRedirectUrl();

    return (
      <View
        className="flex-1 items-center justify-center bg-[#FFFFFF] px-[9.5%]"
        style={{
          paddingTop: Math.max(insets.top + 24, 40),
          paddingBottom: Math.max(insets.bottom + 24, 40),
        }}
      >
        <Text className="text-center text-[24px] font-bold text-[#1C1C1E]">
          Signed in (test view)
        </Text>
        <Text className="mt-[10px] text-center text-[15px] text-[#4A4E54]">
          {displayName ?? "Clerk user"}
        </Text>
        {email ? (
          <Text className="mt-[4px] text-center text-[14px] text-[#4A4E54]">
            {email}
          </Text>
        ) : null}
        {user?.id ? (
          <Text className="mt-[8px] text-center text-[12px] text-[#8A8A8A]">
            {`ID: ${user.id}`}
          </Text>
        ) : null}
        <Text
          selectable
          className="mt-[12px] text-center text-[11px] leading-[16px] text-[#8A8A8A]"
        >
          {`Redirect URL: ${redirectUrl}`}
        </Text>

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
          style={[styles.appleButtonShadow, isSigningOut && styles.disabledButton]}
        >
          {isSigningOut ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text className="text-[16.5px] font-semibold text-[#FFFFFF]">
              Sign Out
            </Text>
          )}
        </Pressable>
      </View>
    );
  }

  return (
    <AuthScreenView
      onGooglePress={() => void handleSSO("oauth_google")}
      onApplePress={() => void handleSSO("oauth_apple")}
      busyStrategy={busyStrategy}
      errorMessage={errorMessage}
      debugRedirectUrl={debugRedirectUrl}
    />
  );
}

function MissingKeyAuthScreen() {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const showMissingKey = () => {
    setErrorMessage(
      "Missing EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in doctor/.env.local."
    );
  };

  return (
    <AuthScreenView
      onGooglePress={showMissingKey}
      onApplePress={showMissingKey}
      busyStrategy={null}
      errorMessage={errorMessage}
      debugRedirectUrl={null}
    />
  );
}

export default function AuthScreen() {
  return hasClerkKey ? <ClerkAuthScreen /> : <MissingKeyAuthScreen />;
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
  disabledButton: {
    opacity: 0.7,
  },
});
