import { useAuth } from "@clerk/expo";
import { useSignIn, useSignUp } from "@clerk/expo/legacy";
import { isClerkAPIResponseError } from "@clerk/expo";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const hasClerkKey = Boolean(process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY);

type AuthStep = "email" | "code";
type AuthMode = "signIn" | "signUp";

function extractClerkError(error: unknown): string {
  if (isClerkAPIResponseError(error)) {
    return error.errors.map((e) => e.longMessage ?? e.message).join(" ");
  }
  return error instanceof Error ? error.message : "Something went wrong.";
}

function hasErrorCode(error: unknown, code: string): boolean {
  return (
    isClerkAPIResponseError(error) &&
    error.errors.some((entry) => entry.code === code)
  );
}

function EmailAuthForm() {
  const insets = useSafeAreaInsets();
  const { isSignedIn } = useAuth();
  const {
    signIn,
    setActive: setSignInActive,
    isLoaded: isSignInLoaded,
  } = useSignIn();
  const {
    signUp,
    setActive: setSignUpActive,
    isLoaded: isSignUpLoaded,
  } = useSignUp();

  const [step, setStep] = useState<AuthStep>("email");
  const [mode, setMode] = useState<AuthMode>("signIn");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [emailAddressId, setEmailAddressId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (isSignedIn) {
    return (
      <View
        className="flex-1 items-center justify-center bg-[#FAFAF8] px-[9.5%]"
        style={{
          paddingTop: Math.max(insets.top + 20, 32),
          paddingBottom: Math.max(insets.bottom + 20, 32),
        }}
      >
        <Text className="text-center text-[20px] font-bold text-[#1F1F1F]">
          You’re signed in
        </Text>
        <Pressable
          onPress={() => router.replace("/(tabs)")}
          accessibilityRole="button"
          className="mt-[24px] h-[52px] w-full items-center justify-center rounded-[13px] bg-[#3A86FF] active:opacity-85"
        >
          <Text className="text-[16px] font-semibold text-[#FFFFFF]">
            Continue
          </Text>
        </Pressable>
      </View>
    );
  }

  const sendCode = async (isResend = false) => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setErrorMessage("Enter a valid email address.");
      return;
    }

    if (!isSignInLoaded || !isSignUpLoaded || !signIn || !signUp) {
      setErrorMessage("Authentication is still loading. Please try again.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setInfoMessage(null);

    try {
      if (isResend && mode === "signIn" && emailAddressId) {
        await signIn.prepareFirstFactor({
          strategy: "email_code",
          emailAddressId,
        });
        setInfoMessage(`Sent a new code to ${trimmedEmail}.`);
        return;
      }

      if (isResend && mode === "signUp") {
        await signUp.prepareEmailAddressVerification({
          strategy: "email_code",
        });
        setInfoMessage(`Sent a new code to ${trimmedEmail}.`);
        return;
      }

      try {
        const result = await signIn.create({ identifier: trimmedEmail });
        const emailCodeFactor = result.supportedFirstFactors?.find(
          (factor) => factor.strategy === "email_code"
        );

        if (!emailCodeFactor || !("emailAddressId" in emailCodeFactor)) {
          setErrorMessage(
            "Email verification code sign-in is not enabled for this account in Clerk."
          );
          return;
        }

        await signIn.prepareFirstFactor({
          strategy: "email_code",
          emailAddressId: emailCodeFactor.emailAddressId,
        });
        setMode("signIn");
        setEmailAddressId(emailCodeFactor.emailAddressId);
        setStep("code");
        setCode("");
        setInfoMessage(`We sent a verification code to ${trimmedEmail}.`);
      } catch (signInError) {
        if (hasErrorCode(signInError, "form_identifier_not_found")) {
          await signUp.create({ emailAddress: trimmedEmail });
          await signUp.prepareEmailAddressVerification({
            strategy: "email_code",
          });
          setMode("signUp");
          setEmailAddressId(null);
          setStep("code");
          setCode("");
          setInfoMessage(
            `No account found — we sent a sign-up code to ${trimmedEmail}.`
          );
          return;
        }
        throw signInError;
      }
    } catch (error) {
      setErrorMessage(extractClerkError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const verifyCode = async () => {
    const trimmedCode = code.trim();
    if (!trimmedCode) {
      setErrorMessage("Enter the verification code from your email.");
      return;
    }

    if (!isSignInLoaded || !isSignUpLoaded || !signIn || !signUp) {
      setErrorMessage("Authentication is still loading. Please try again.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setInfoMessage(null);

    try {
      if (mode === "signIn") {
        const result = await signIn.attemptFirstFactor({
          strategy: "email_code",
          code: trimmedCode,
        });

        if (result.status === "complete" && result.createdSessionId) {
          await setSignInActive({ session: result.createdSessionId });
          router.replace("/(tabs)");
          return;
        }

        setErrorMessage(
          `Sign-in needs an extra step (status: ${result.status ?? "incomplete"}). Check your Clerk Dashboard settings.`
        );
      } else {
        const result = await signUp.attemptEmailAddressVerification({
          code: trimmedCode,
        });

        if (result.status === "complete" && result.createdSessionId) {
          await setSignUpActive({ session: result.createdSessionId });
          router.replace("/(tabs)");
          return;
        }

        setErrorMessage(
          `Sign-up needs an extra step (status: ${result.status ?? "incomplete"}). Check required fields in Clerk Dashboard.`
        );
      }
    } catch (error) {
      setErrorMessage(extractClerkError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChangeEmail = () => {
    setStep("email");
    setCode("");
    setEmailAddressId(null);
    setInfoMessage(null);
    setErrorMessage(null);
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-[#FAFAF8]"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: Math.max(insets.top + 16, 28),
          paddingBottom: Math.max(insets.bottom + 24, 36),
          paddingHorizontal: 28,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={10}
          className="self-start py-1 active:opacity-60"
        >
          <Text className="text-[15px] font-medium text-[#3A86FF]">← Back</Text>
        </Pressable>

        <View className="mt-[28px]">
          <Text className="text-[24px] font-bold leading-[32px] text-[#1F1F1F]">
            {step === "email" ? "Continue with Email" : "Enter verification code"}
          </Text>
          <Text className="mt-[8px] text-[14px] leading-[20px] text-[#8A8A8A]">
            {step === "email"
              ? "Temporary sign-in for Expo Go testing. We’ll email you a one-time code."
              : `Enter the code sent to ${email.trim().toLowerCase()}.`}
          </Text>
        </View>

        <View className="mt-[28px]">
          {step === "email" ? (
            <>
              <Text className="mb-[8px] text-[14px] font-medium text-[#1F1F1F]">
                Email address
              </Text>
              <TextInput
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="you@example.com"
                placeholderTextColor="#8A8A8A"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                keyboardType="email-address"
                textContentType="emailAddress"
                returnKeyType="send"
                onSubmitEditing={() => void sendCode(false)}
                editable={!isSubmitting}
                className="h-[52px] rounded-[13px] border border-[#E5E9F0] bg-[#FFFFFF] px-[16px] text-[15px] text-[#1F1F1F]"
              />
            </>
          ) : (
            <>
              <Text className="mb-[8px] text-[14px] font-medium text-[#1F1F1F]">
                Verification code
              </Text>
              <TextInput
                value={code}
                onChangeText={(value) => {
                  setCode(value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="123456"
                placeholderTextColor="#8A8A8A"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                returnKeyType="done"
                onSubmitEditing={() => void verifyCode()}
                editable={!isSubmitting}
                className="h-[52px] rounded-[13px] border border-[#E5E9F0] bg-[#FFFFFF] px-[16px] text-[16px] tracking-[2px] text-[#1F1F1F]"
              />
            </>
          )}

          {infoMessage ? (
            <Text className="mt-[12px] text-[13px] leading-[18px] text-[#344C57]">
              {infoMessage}
            </Text>
          ) : null}

          {errorMessage ? (
            <View className="mt-[14px] rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2">
              <Text className="text-[13px] leading-[18px] text-[#991B1B]">
                {errorMessage}
              </Text>
            </View>
          ) : null}

          <Pressable
            onPress={() =>
              step === "email" ? void sendCode(false) : void verifyCode()
            }
            disabled={isSubmitting}
            accessibilityRole="button"
            className="mt-[22px] h-[52px] w-full items-center justify-center rounded-[13px] bg-[#3A86FF] active:opacity-85"
            style={isSubmitting && styles.disabledButton}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text className="text-[16px] font-semibold text-[#FFFFFF]">
                {step === "email" ? "Send code" : "Verify & Continue"}
              </Text>
            )}
          </Pressable>

          {step === "code" ? (
            <View className="mt-[18px] flex-row items-center justify-between">
              <Pressable
                onPress={() => void sendCode(true)}
                disabled={isSubmitting}
                hitSlop={8}
                className="active:opacity-60"
              >
                <Text className="text-[14px] font-medium text-[#3A86FF]">
                  Resend code
                </Text>
              </Pressable>
              <Pressable
                onPress={handleChangeEmail}
                disabled={isSubmitting}
                hitSlop={8}
                className="active:opacity-60"
              >
                <Text className="text-[14px] text-[#8A8A8A]">
                  Use a different email
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default function EmailAuthScreen() {
  const insets = useSafeAreaInsets();

  if (!hasClerkKey) {
    return (
      <View
        className="flex-1 items-center justify-center bg-[#FAFAF8] px-[28px]"
        style={{
          paddingTop: Math.max(insets.top + 16, 28),
          paddingBottom: Math.max(insets.bottom + 24, 36),
        }}
      >
        <Text className="text-center text-[15px] leading-[22px] text-[#991B1B]">
          Missing EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in doctor/.env.local.
        </Text>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          className="mt-[16px] active:opacity-60"
        >
          <Text className="text-[15px] font-medium text-[#3A86FF]">← Back</Text>
        </Pressable>
      </View>
    );
  }

  return <EmailAuthForm />;
}

const styles = StyleSheet.create({
  disabledButton: {
    opacity: 0.7,
  },
});
