import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Switch,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Flame, Trophy, Activity, BellRing } from "lucide-react-native";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/hooks/useAuth";
import { useClientStats } from "@/hooks/useLogs";
import { getReminderPrefs, setDailyReminder } from "@/services/notifications";

const REL_DATE = new Intl.DateTimeFormat("es-MX", {
  day: "2-digit",
  month: "short",
});

const COMMON_TIMES = [
  { h: 6, m: 0, label: "6:00 AM" },
  { h: 7, m: 0, label: "7:00 AM" },
  { h: 8, m: 0, label: "8:00 AM" },
  { h: 12, m: 0, label: "12:00 PM" },
  { h: 18, m: 0, label: "6:00 PM" },
  { h: 20, m: 0, label: "8:00 PM" },
];

export default function ProfileScreen() {
  const { profile, signOut } = useAuth();
  const { data: stats, isLoading } = useClientStats(profile?.id);

  const [reminderOn, setReminderOn] = useState(false);
  const [reminderHour, setReminderHour] = useState(8);
  const [reminderMin, setReminderMin] = useState(0);
  const [savingReminder, setSavingReminder] = useState(false);

  useEffect(() => {
    getReminderPrefs().then((p) => {
      setReminderOn(p.enabled);
      setReminderHour(p.hour);
      setReminderMin(p.minute);
    });
  }, []);

  const persistReminder = async (enabled: boolean, h: number, m: number) => {
    setSavingReminder(true);
    try {
      await setDailyReminder({ enabled, hour: h, minute: m });
      setReminderOn(enabled);
      setReminderHour(h);
      setReminderMin(m);
    } catch (e: any) {
      Alert.alert("Notificaciones", e?.message ?? "No se pudo activar");
      setReminderOn(false);
    } finally {
      setSavingReminder(false);
    }
  };

  const selectedTime = useMemo(
    () => `${String(reminderHour).padStart(2, "0")}:${String(reminderMin).padStart(2, "0")}`,
    [reminderHour, reminderMin],
  );

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 48, gap: 16 }}>
        <View>
          <Text className="text-text-muted uppercase tracking-widest text-xs">
            Mi perfil
          </Text>
          <Text className="text-text-primary text-3xl font-bold mt-1">
            {profile?.full_name}
          </Text>
        </View>

        {isLoading ? (
          <ActivityIndicator color="#00E676" />
        ) : (
          <View className="flex-row gap-3">
            <StatCard
              icon={<Flame color="#FF3D71" size={20} />}
              label="Racha"
              value={`${stats?.streakDays ?? 0}`}
              suffix={(stats?.streakDays ?? 0) === 1 ? "día" : "días"}
            />
            <StatCard
              icon={<Activity color="#00E676" size={20} />}
              label="Semana"
              value={`${stats?.trainedThisWeek ?? 0}`}
              suffix="de 7"
            />
            <StatCard
              icon={<Trophy color="#00E676" size={20} />}
              label="Total"
              value={`${stats?.totalSessions ?? 0}`}
            />
          </View>
        )}

        {stats?.recentPRs && stats.recentPRs.length > 0 && (
          <Card>
            <View className="flex-row items-center gap-2 mb-3">
              <Trophy color="#FF3D71" size={16} />
              <Text className="text-text-muted text-xs uppercase tracking-widest font-bold">
                Tus últimos PRs
              </Text>
            </View>
            <View className="gap-2">
              {stats.recentPRs.map((pr, i) => (
                <View
                  key={i}
                  className="flex-row items-center bg-bg border border-border rounded-xl px-3 py-2"
                >
                  <View className="flex-1">
                    <Text
                      className="text-text-primary text-sm font-semibold"
                      numberOfLines={1}
                    >
                      {pr.exerciseName}
                    </Text>
                    <Text className="text-text-muted text-xs mt-0.5">
                      {REL_DATE.format(new Date(pr.date))} · superaste {pr.prev} kg
                    </Text>
                  </View>
                  <View className="bg-accent-alt/15 border border-accent-alt px-2.5 py-1 rounded-md">
                    <Text className="text-accent-alt font-bold text-sm">
                      {pr.weight} kg
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </Card>
        )}

        <Card>
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center gap-2">
              <BellRing color="#00E676" size={16} />
              <Text className="text-text-primary font-bold">Recordatorio diario</Text>
            </View>
            <Switch
              value={reminderOn}
              onValueChange={(v) => persistReminder(v, reminderHour, reminderMin)}
              disabled={savingReminder}
              trackColor={{ false: "#252C37", true: "#00E676" }}
              thumbColor="#F5F7FA"
            />
          </View>
          <Text className="text-text-muted text-xs mb-3">
            {reminderOn
              ? `Recibirás un aviso diario a las ${selectedTime}.`
              : "Activa para recibir un recordatorio para entrenar."}
          </Text>
          {reminderOn && (
            <View className="flex-row flex-wrap gap-2">
              {COMMON_TIMES.map((t) => {
                const active = t.h === reminderHour && t.m === reminderMin;
                return (
                  <Pressable
                    key={t.label}
                    disabled={savingReminder}
                    onPress={() => persistReminder(true, t.h, t.m)}
                    className={`px-3 py-2 rounded-xl border ${
                      active
                        ? "bg-accent border-accent"
                        : "bg-surface-2 border-border"
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        active ? "text-bg" : "text-text-primary"
                      }`}
                    >
                      {t.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </Card>

        <Card>
          <Text className="text-text-muted text-xs uppercase">Rol</Text>
          <Text className="text-text-primary text-lg font-semibold mt-1 capitalize">
            {profile?.role}
          </Text>
        </Card>

        <Button label="Cerrar sesión" variant="secondary" onPress={() => signOut()} />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({
  icon,
  label,
  value,
  suffix,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  suffix?: string;
}) {
  return (
    <View className="flex-1 bg-surface border border-border rounded-2xl p-3">
      <View className="flex-row items-center gap-1.5 mb-1">
        {icon}
        <Text className="text-text-muted text-[10px] uppercase tracking-wider">
          {label}
        </Text>
      </View>
      <Text className="text-text-primary text-2xl font-bold">{value}</Text>
      {suffix && <Text className="text-text-muted text-[10px]">{suffix}</Text>}
    </View>
  );
}
