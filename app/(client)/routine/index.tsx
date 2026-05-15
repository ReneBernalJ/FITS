import { useMemo, useState } from "react";
import { View, Text, ActivityIndicator, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAuth } from "@/hooks/useAuth";
import { useActiveRoutine, useDayExercises, useRoutineDays } from "@/hooks/useRoutine";
import { useTodayLogsForClient } from "@/hooks/useLogs";
import { WeekdayCarousel } from "@/components/routine/WeekdayCarousel";
import { ExerciseCard } from "@/components/routine/ExerciseCard";
import { WEEKDAYS } from "@/types/db";

function todayWeekday(): number {
  const js = new Date().getDay(); // 0=Dom, 1=Lun
  return js === 0 ? 7 : js;
}

export default function RoutineHome() {
  const { profile } = useAuth();
  const router = useRouter();
  const today = todayWeekday();
  const [selected, setSelected] = useState(today);

  const { data: routine, isLoading: loadingRoutine } = useActiveRoutine(profile?.id);
  const { data: days } = useRoutineDays(routine?.id);
  const day = useMemo(
    () => days?.find((d) => d.weekday === selected),
    [days, selected],
  );
  const { data: exercises, isLoading: loadingExs } = useDayExercises(day?.id);
  const { doneIds } = useTodayLogsForClient(profile?.id);

  const dayLabel = WEEKDAYS.find((d) => d.id === selected)?.long ?? "";

  const doneCount = useMemo(() => {
    if (!exercises || selected !== today) return 0;
    return exercises.filter((e) => doneIds.has(e.id)).length;
  }, [exercises, doneIds, selected, today]);

  const showProgress = selected === today && !!exercises?.length && !day?.rest_day;

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="px-6 pt-4 pb-2">
        <Text className="text-text-muted text-sm">Hola,</Text>
        <Text className="text-text-primary text-3xl font-bold">
          {profile?.full_name ?? "Atleta"}
        </Text>
      </View>

      <View className="mt-4">
        <WeekdayCarousel selected={selected} today={today} onSelect={setSelected} />
      </View>

      <View className="px-6 mt-6 mb-3 flex-row items-end justify-between">
        <View className="flex-1">
          <Text className="text-text-primary text-xl font-bold">{dayLabel}</Text>
          {day?.title && (
            <Text className="text-accent text-sm font-semibold uppercase tracking-wider mt-0.5">
              {day.title}
            </Text>
          )}
        </View>
        {showProgress && (
          <View className="bg-surface border border-border px-3 py-1.5 rounded-full">
            <Text className="text-text-primary text-xs font-bold">
              <Text className="text-accent">{doneCount}</Text>
              <Text className="text-text-muted"> / {exercises!.length} hoy</Text>
            </Text>
          </View>
        )}
      </View>

      {loadingRoutine || loadingExs ? (
        <ActivityIndicator color="#00E676" className="mt-6" />
      ) : day?.rest_day ? (
        <View className="items-center mt-12 px-6">
          <Text className="text-5xl mb-4">😌</Text>
          <Text className="text-text-primary text-lg font-bold">Día de descanso</Text>
          <Text className="text-text-muted text-center mt-1">
            Recupérate, hidrátate y duerme bien.
          </Text>
        </View>
      ) : !exercises?.length ? (
        <View className="items-center mt-12 px-6">
          <Text className="text-text-muted text-center">
            No hay ejercicios asignados para este día.
          </Text>
        </View>
      ) : (
        <FlatList
          data={exercises}
          keyExtractor={(it) => it.id}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 32, gap: 12 }}
          renderItem={({ item }) => (
            <ExerciseCard
              item={item}
              done={selected === today && doneIds.has(item.id)}
              onPress={() => router.push(`/(client)/exercise/${item.id}`)}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}
