import { Platform } from "react-native";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";

export type PushStatus = {
  type: "push";
  permission: "granted" | "denied" | "undetermined";
  token: string | null;
  platform: "ios" | "android";
};

// Show notifications even while the app is open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function ensureAndroidChannel() {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync("default", {
    name: "Messages and part alerts",
    importance: Notifications.AndroidImportance.HIGH,
    lightColor: "#ec6a0c",
  });
}

/** Current permission + Expo push token. `ask` shows the system prompt if we haven't asked yet. */
export async function getPushStatus(ask: boolean): Promise<PushStatus> {
  const platform = Platform.OS === "ios" ? "ios" : "android";
  await ensureAndroidChannel();

  let { status, canAskAgain } = await Notifications.getPermissionsAsync();
  if (status !== "granted" && ask && canAskAgain) {
    ({ status } = await Notifications.requestPermissionsAsync());
  }
  const permission = status === "granted" ? "granted" : status === "denied" ? "denied" : "undetermined";
  if (permission !== "granted" || !Device.isDevice) return { type: "push", permission, token: null, platform };

  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  try {
    const { data } = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    return { type: "push", permission, token: data, platform };
  } catch (e) {
    console.warn("push token failed", e);
    return { type: "push", permission, token: null, platform };
  }
}

/** The page a tapped notification should open (we send { url } in the data). */
export function urlFromResponse(response: Notifications.NotificationResponse | null) {
  const url = response?.notification.request.content.data?.url;
  return typeof url === "string" ? url : null;
}
