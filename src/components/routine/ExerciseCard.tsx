import { Pressable, Text, View } from "react-native";
import { Play } from "lucide-react-native";
import type { RoutineExercise } from "@/types/db";

type Props = {
  item: RoutineExercise;
  onPress: () => void;
};

export function ExerciseCard({ item, onPress }: Props) {
  const hasVideo = !!(item.custom_video_url || item.exercise?.video_url);
  return (
    <Pressable
      onPress={onPress}
      className="bg-surface border border-border rounded-2xl p-4 flex-row items-center gap-4 active:opacity-80"
    >
      <View className="w-14 h-14 rounded-xl bg-surface-2 items-center justify-center">
        <Play color={hasVideo ? "#00E676" : "#8A94A6"} size={22} fill={hasVideo ? "#00E676" : "transparent"} />
      </View>
      <View className="flex-1">
        <Text className="text-text-primary font-bold text-base" numberOfLines={1}>
          {item.exercise?.name ?? "Ejercicio"}
        </Text>
        {item.exercise?.muscle_group && (
          <Text className="text-text-muted text-xs uppercase tracking-wider mt-0.5">
            {item.exercise.muscle_group}
          </Text>
        )}
        <View className="flex-row gap-2 mt-2">
          <View className="bg-bg px-2 py-1 rounded-md border border-border">
            <Text className="text-accent text-xs font-bold">
              {item.sets} × {item.reps}
            </Text>
          </View>
          {item.rest_seconds && (
            <View className="bg-bg px-2 py-1 rounded-md border border-border">
              <Text className="text-text-muted text-xs">{item.rest_seconds}s desc.</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}
