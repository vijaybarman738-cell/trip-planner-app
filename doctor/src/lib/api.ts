import Constants from "expo-constants";
import { Platform } from "react-native";

export function getApiBaseUrl(): string {
  if (Platform.OS === "web") {
    return "";
  }

  if (__DEV__) {
    const hostUri =
      Constants.expoConfig?.hostUri ??
      (Constants.expoGoConfig as { debuggerHost?: string } | null | undefined)
        ?.debuggerHost;

    if (hostUri) {
      const cleaned = hostUri.replace(/^https?:\/\//, "").replace(/\/+$/, "");
      if (cleaned.includes(".exp.direct")) {
        return `https://${cleaned.replace(/:443$/, "")}`;
      }
      if (cleaned.includes(":")) {
        return `http://${cleaned}`;
      }
      return `http://${cleaned}:8081`;
    }

    if (Platform.OS === "android") {
      return "http://10.0.2.2:8081";
    }
    return "http://localhost:8081";
  }

  return "";
}

export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const baseUrl = getApiBaseUrl();
  if (!baseUrl && Platform.OS !== "web") {
    throw new Error("API server URL is not configured for this build.");
  }
  return fetch(`${baseUrl}${cleanPath}`, init);
}
