import { useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft, Plus, Trash2 } from "lucide-react-native";
import { useActiveRoutine, useDayExercises, useRoutineDays } from "@/hooks/useRoutine";
import { deleteRoutineExercise } from "@/services/supabase/routines";
import { WeekdayCarousel } from "@/components/routine/WeekdayCarousel";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useQueryClient } from "@tanstack/react-query";
import { WEEKDAYS } from "@/types/db";

export default function EditClientRoutine() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const [selected, setSelected] = useState(1);

  const { data: routine, isLoading } = useActiveRoutine(id);
  const { data: days } = useRoutineDays(routine?.id);
  const day = useMemo(
    () => days?.find((d) => d.weekday === selected),
    [days, selected],
  );
  const { data: exercises } = useDayExercises(day?.id);

  const onDelete = async (exId: string) => {
    await deleteRoutineExercise(exId);
    qc.invalidateQueries({ queryKey: ["routine-day", day?.id, "exercises"] });
  };

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="px-4 py-2 flex-row items-center">
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-surface items-center justify-center"
        >
          <ChevronLeft color="#F5F7FA" size={22} />
        </Pressable>
        <Text className="text-text-primary text-lg font-bold ml-2">Editar rutina</Text>
      </View>

      <View className="mt-2">
        <WeekdayCarousel selected={selected} today={0} onSelect={setSelected} />
      </View>

      <View className="px-6 mt-6 mb-2 flex-row items-center justify-between">
        <Text className="text-text-primary text-xl font-bold">
          {WEEKDAYS.find((d) => d.id === selected)?.long}
        </Text>
        <Pressable
          onPress={() =>
            router.push(
              `/(admin)/exercises/new?routineDayId=${day?.id ?? ""}&clientId=${id}`,
            )
          }
          className="w-10 h-10 rounded-full bg-accent items-center justify-center"
        >
          <Plus color="#0B0F14" size={22} />
        </Pressable>
      </View>

      {isLoading ? (
        <ActivityIndicator color="#00E676" />
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 32, gap: 10 }}
        >
          {!day ? (
            <Card>
              <Text className="text-text-muted">
                Este cliente aún no tiene rutina activa. Crea una desde el panel.
              </Text>
            </Card>
          ) : exercises?.length === 0 ? (
            <Card>
              <Text className="text-text-muted">Sin ejercicios para este día.</Text>
            </Card>
          ) : (
            exercises?.map((e) => (
              <Card key={e.id} className="flex-row items-center">
                <View className="flex-1">
                  <Text className="text-text-primary font-bold">
                    {e.exercise?.name}
                  </Text>
                  <Text className="text-accent text-xs mt-1 font-semibold">
                    {e.sets} × {e.reps}
                    {e.rest_seconds ? ` • ${e.rest_seconds}s desc.` : ""}
                  </Text>
                </View>
                <Pressable
                  onPress={() => onDelete(e.id)}
                  className="w-10 h-10 items-center justify-center"
                >
                  <Trash2 color="#FF3D71" size={20} />
                </Pressable>
              </Card>
            ))
          )}

          <View className="h-2" />
          <Button
            label="Añadir ejercicio"
            onPress={() =>
              router.push(
                `/(admin)/exercises/new?routineDayId=${day?.id ?? ""}&clientId=${id}`,
              )
            }
            disabled={!day}
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
