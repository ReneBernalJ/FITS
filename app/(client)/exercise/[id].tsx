import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useRoutineExercise } from "@/hooks/useRoutine";
import { VideoPlayer } from "@/components/video/VideoPlayer";
import { Card } from "@/components/ui/Card";

export default function ExerciseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: ex } = useRoutineExercise(id);

  const videoSource = ex?.custom_video_url ?? ex?.exercise?.video_url ?? null;

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="flex-row items-center px-4 py-2">
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-surface items-center justify-center"
        >
          <ChevronLeft color="#F5F7FA" size={22} />
        </Pressable>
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
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
