import { useState } from "react";
import { View, Text, ScrollView, Pressable, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft, Check, RotateCcw, Trophy } from "lucide-react-native";
import { useRoutineExercise } from "@/hooks/useRoutine";
import {
  useIsLogPR,
  useMarkExerciseDone,
  useTodayLog,
  useUnmarkExerciseDone,
} from "@/hooks/useLogs";
import { useAuth } from "@/hooks/useAuth";
import { VideoPlayer } from "@/components/video/VideoPlayer";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ExerciseHistory } from "@/components/exercise/ExerciseHistory";
import { LogExerciseModal } from "@/components/exercise/LogExerciseModal";

export default function ExerciseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { profile } = useAuth();
  const { data: ex } = useRoutineExercise(id);
  const { data: todayLog } = useTodayLog(profile?.id, id);
  const markDone = useMarkExerciseDone(profile?.id, id);
  const unmark = useUnmarkExerciseDone(profile?.id, id);
  const [showLog, setShowLog] = useState(false);

  const videoSource = ex?.custom_video_url ?? ex?.exercise?.video_url ?? null;
  const done = !!todayLog;
  const { data: prCheck } = useIsLogPR(
    profile?.id,
    id,
    done && todayLog?.weight_used != null,
  );
  const isPR = !!prCheck?.isPR;

  const onSaveLog = async (vals: {
    setsDone: number;
    repsDone: string;
    weightUsed: number | null;
  }) => {
    try {
      await markDone.mutateAsync(vals);
      setShowLog(false);
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo guardar el registro");
    }
  };

  const onUnmark = () => {
    if (!todayLog) return;
    Alert.alert("Desmarcar", "¿Quitar el registro de hoy?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Desmarcar",
        style: "destructive",
        onPress: () => unmark.mutate(todayLog.id),
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="flex-row items-center justify-between px-4 py-2">
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-surface items-center justify-center"
        >
          <ChevronLeft color="#F5F7FA" size={22} />
        </Pressable>
        <View className="flex-row items-center gap-2">
          {isPR && (
            <View className="flex-row items-center bg-accent-alt/15 border border-accent-alt px-3 py-1.5 rounded-full">
              <Trophy color="#FF3D71" size={14} />
              <Text className="text-accent-alt text-xs font-bold ml-1.5">PR</Text>
            </View>
          )}
          {done && (
            <View className="flex-row items-center bg-accent/15 border border-accent px-3 py-1.5 rounded-full">
              <Check color="#00E676" size={14} />
              <Text className="text-accent text-xs font-bold ml-1.5">Hecho hoy</Text>
            </View>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {videoSource ? (
          <VideoPlayer source={videoSource} />
        ) : (
          <View className="aspect-video bg-surface items-center justify-center mx-4 rounded-2xl">
            <Text className="text-text-muted">Sin video disponible</Text>
          </View>
        )}

        <View className="px-6 pt-6 gap-4">
          <View>
            {ex?.exercise?.muscle_group && (
              <Text className="text-accent text-xs uppercase tracking-widest font-bold">
                {ex.exercise.muscle_group}
              </Text>
            )}
            <Text className="text-text-primary text-3xl font-bold mt-1">
              {ex?.exercise?.name ?? "Ejercicio"}
            </Text>
          </View>

          <View className="flex-row gap-3">
            <Card className="flex-1">
              <Text className="text-text-muted text-xs uppercase">Series</Text>
              <Text className="text-text-primary text-3xl font-bold mt-1">
                {ex?.sets ?? "-"}
              </Text>
            </Card>
            <Card className="flex-1">
              <Text className="text-text-muted text-xs uppercase">Reps</Text>
              <Text className="text-text-primary text-3xl font-bold mt-1">
                {ex?.reps ?? "-"}
              </Text>
            </Card>
            <Card className="flex-1">
              <Text className="text-text-muted text-xs uppercase">Descanso</Text>
              <Text className="text-text-primary text-3xl font-bold mt-1">
                {ex?.rest_seconds ? `${ex.rest_seconds}s` : "-"}
              </Text>
            </Card>
          </View>

          {ex?.weight_hint && (
            <Card>
              <Text className="text-text-muted text-xs uppercase">Peso sugerido</Text>
              <Text className="text-text-primary text-lg font-semibold mt-1">
                {ex.weight_hint}
              </Text>
            </Card>
          )}

          {ex?.notes && (
            <Card>
              <Text className="text-text-muted text-xs uppercase mb-1">Notas de Lalo</Text>
              <Text className="text-text-primary leading-6">{ex.notes}</Text>
            </Card>
          )}

          {ex?.exercise?.description && (
            <Card>
              <Text className="text-text-muted text-xs uppercase mb-1">Descripción</Text>
              <Text className="text-text-primary leading-6">{ex.exercise.description}</Text>
            </Card>
          )}

          <View className="mt-2">
            {done ? (
              <View className="gap-2">
                {todayLog && (
                  <Card>
                    <Text className="text-text-muted text-xs uppercase tracking-widest font-bold mb-2">
                      Tu registro de hoy
                    </Text>
                    <View className="flex-row gap-4">
                      <View className="flex-1">
                        <Text className="text-text-muted text-[10px] uppercase">
                          Series
                        </Text>
                        <Text className="text-text-primary text-xl font-bold mt-0.5">
                          {todayLog.sets_done ?? "—"}
                        </Text>
                      </View>
                      <View className="flex-1">
                        <Text className="text-text-muted text-[10px] uppercase">
                          Reps
                        </Text>
                        <Text className="text-text-primary text-xl font-bold mt-0.5">
                          {todayLog.reps_done ?? "—"}
                        </Text>
                      </View>
                      <View className="flex-1">
                        <Text className="text-text-muted text-[10px] uppercase">
                          Peso
                        </Text>
                        <Text className="text-accent text-xl font-bold mt-0.5">
                          {todayLog.weight_used != null
                            ? `${todayLog.weight_used} kg`
                            : "—"}
                        </Text>
                      </View>
                    </View>
                  </Card>
                )}
                <Pressable
                  onPress={onUnmark}
                  disabled={unmark.isPending}
                  className="bg-surface-2 border border-border rounded-2xl py-4 flex-row items-center justify-center active:opacity-80"
                >
                  <RotateCcw color="#8A94A6" size={18} />
                  <Text className="text-text-primary font-semibold ml-2">
                    Desmarcar
                  </Text>
                </Pressable>
              </View>
            ) : (
              <Button
                label="Marcar como hecho"
                onPress={() => setShowLog(true)}
                loading={markDone.isPending}
              />
            )}
          </View>

          <View className="mt-4">
            <Text className="text-text-primary text-xl font-bold mb-3">
              Mi progreso
            </Text>
            <ExerciseHistory clientId={profile?.id} routineExerciseId={id} />
          </View>
        </View>
      </ScrollView>

      {ex && (
        <LogExerciseModal
          visible={showLog}
          onClose={() => setShowLog(false)}
          plannedSets={ex.sets}
          plannedReps={ex.reps}
          plannedWeightHint={ex.weight_hint}
          saving={markDone.isPending}
          onSave={onSaveLog}
        />
      )}
    </SafeAreaView>
  );
}
