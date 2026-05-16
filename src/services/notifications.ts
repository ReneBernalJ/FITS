import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

const STORAGE_KEY = "lalofit:daily-reminder";
const CHANNEL_ID = "lalofit-daily";

type Prefs = { enabled: boolean; hour: number; minute: number };

const DEFAULT: Prefs = { enabled: false, hour: 8, minute: 0 };

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function getReminderPrefs(): Promise<Prefs> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return DEFAULT;
  try {
    return { ...DEFAULT, ...(JSON.parse(raw) as Partial<Prefs>) };
  } catch {
    return DEFAULT;
  }
}

async function savePrefs(prefs: Prefs) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
}

async function ensurePermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === "granted") return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

async function ensureAndroidChannel() {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: "Recordatorios diarios",
    importance: Notifications.AndroidImportance.DEFAULT,
    lightColor: "#00E676",
  });
}

async function cancelScheduled() {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    all
      .filter((n) => n.identifier.startsWith("lalofit-daily"))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
}

export async function setDailyReminder(prefs: Prefs): Promise<Prefs> {
  await savePrefs(prefs);
  await cancelScheduled();
  if (!prefs.enabled) return prefs;

  const ok = await ensurePermissions();
  if (!ok) {
    const disabled = { ...prefs, enabled: false };
    await savePrefs(disabled);
    throw new Error("Permiso de notificaciones denegado.");
  }
  await ensureAndroidChannel();

  await Notifications.scheduleNotificationAsync({
    identifier: "lalofit-daily",
    content: {
      title: "LaloFit",
      body: "Tu rutina de hoy te espera. Vamos por más 💪",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: prefs.hour,
      minute: prefs.minute,
    },
  });

  return prefs;
}
