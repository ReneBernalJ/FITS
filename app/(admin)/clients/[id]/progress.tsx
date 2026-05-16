import { View, Text, Pressable, ScrollView, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft, ChevronRight, Flame, Trophy, Activity } from "lucide-react-native";
import { Card } from "@/components/ui/Card";
import { useClient } from "@/hooks/useClients";
import { useClientLoggedExercises, useClientStats } from "@/hooks/useLogs";

const REL_DATE = new Intl.DateTimeFormat("es-MX", {
  day: "2-digit",
  month: "short",
});

export default function ClientProgress() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: client } = useClient(id);
  const { data: stats } = useClientStats(id);
  const { data: exercises, isLoading } = useClientLoggedExercises(id);

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="px-4 py-2 flex-row items-center">
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-surface items-center justify-center"
        >
          <ChevronLeft color="#F5F7FA" size={22} />
        </Pressable>
        <View className="ml-2 flex-1">
          <Text className="text-text-muted text-xs">Progreso</Text>
          <Text className="text-text-primary text-lg font-bold" numberOfLines={1}>
            {client?.full_name ?? ""}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 48, gap: 14 }}>
        <View className="flex-row gap-3">
          <StatCard
            icon={<Flame color="#FF3D71" size={20} />}
            label="Racha"
            value={`${stats?.streakDays ?? 0}`}
            suffix={(stats?.streakDays ?? 0) === 1 ? "día" : "días"}
          />
          <StatCard
            icon={<Activity color="#00E676" size={20} />}
            label="Esta semana"
            value={`${stats?.trainedThisWeek ?? 0}`}
            suffix="de 7"
          />
          <StatCard
            icon={<Trophy color="#00E676" size={20} />}
            label="Sesiones"
            value={`${stats?.totalSessions ?? 0}`}
          />
        </View>

        {stats?.recentPRs && stats.recentPRs.length > 0 && (
          <Card>
            <View className="flex-row items-center gap-2 mb-3">
              <Trophy color="#FF3D71" size={16} />
              <Text className="text-text-muted text-xs uppercase tracking-widest font-bold">
                Récords personales recientes
              </Text>
            </View>
            <View className="gap-2">
              {stats.recentPRs.map((pr, i) => (
                <View
                  key={i}
                  className="flex-row items-center bg-bg border border-border rounded-xl px-3 py-2"
                >
                  <View className="flex-1">
                    <Text className="text-text-primary text-sm font-semibold" numberOfLines={1}>
                      {pr.exerciseName}
                    </Text>
                    <Text className="text-text-muted text-xs mt-0.5">
                      {REL_DATE.format(new Date(pr.date))} · superó {pr.prev} kg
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

        <View>
          <Text className="text-text-primary text-lg font-bold mb-2">
            Ejercicios con registro
          </Text>
          <Text className="text-text-muted text-xs mb-3">
            Toca uno para ver su evolución.
          </Text>
        </View>

        {isLoading ? (
          <ActivityIndicator color="#00E676" />
        ) : !exercises?.length ? (
          <Card>
            <Text className="text-text-muted text-center">
              Este cliente aún no ha registrado ningún ejercicio.
            </Text>
          </Card>
        ) : (
          <View className="gap-2">
            {exercises.map((e) => (
              <Pressable
                key={e.routine_exercise_id}
                onPress={() =>
                  router.push(`/(admin)/clients/${id}/exercise/${e.routine_exercise_id}`)
                }
                className="bg-surface border border-border rounded-2xl px-4 py-3 flex-row items-center active:opacity-80"
              >
                <View className="flex-1">
                  <Text className="text-text-primary font-bold" numberOfLines={1}>
                    {e.exercise_name}
                  </Text>
                  <View className="flex-row gap-3 mt-1">
                    {e.muscle_group && (
                      <Text className="text-accent text-[10px] uppercase tracking-wider font-bold">
                        {e.muscle_group}
                      </Text>
                    )}
                    <Text className="text-text-muted text-[10px]">
                      {e.log_count} {e.log_count === 1 ? "sesión" : "sesiones"} · última{" "}
                      {REL_DATE.format(new Date(e.last_performed_at))}
                    </Text>
                  </View>
                </View>
                {e.max_weight != null && (
                  <View className="bg-accent/10 border border-accent px-2 py-1 rounded-md mr-2">
                    <Text className="text-accent font-bold text-xs">
                      {e.max_weight} kg
                    </Text>
                  </View>
                )}
                <ChevronRight color="#8A94A6" size={18} />
              </Pressable>
            ))}
          </View>
        )}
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
