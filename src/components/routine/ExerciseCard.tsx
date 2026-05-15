import { Pressable, Text, View } from "react-native";
import { Play, Check } from "lucide-react-native";
import type { RoutineExercise } from "@/types/db";

type Props = {
  item: RoutineExercise;
  onPress: () => void;
  done?: boolean;
};

export function ExerciseCard({ item, onPress, done = false }: Props) {
  const hasVideo = !!(item.custom_video_url || item.exercise?.video_url);
  return (
    <Pressable
      onPress={onPress}
      className={`bg-surface border rounded-2xl p-4 flex-row items-center gap-4 active:opacity-80 ${
        done ? "border-accent" : "border-border"
      }`}
    >
      <View
        className={`w-14 h-14 rounded-xl items-center justify-center ${
          done ? "bg-accent" : "bg-surface-2"
        }`}
      >
        {done ? (
          <Check color="#0B0F14" size={26} strokeWidth={3} />
        ) : (
          <Play
            color={hasVideo ? "#00E676" : "#8A94A6"}
            size={22}
            fill={hasVideo ? "#00E676" : "transparent"}
          />
        )}
      </View>
      <View className="flex-1">
        <View className="flex-row items-center gap-2">
          <Text
            className={`font-bold text-base flex-1 ${
              done ? "text-text-muted line-through" : "text-text-primary"
            }`}
            numberOfLines={1}
          >
            {item.exercise?.name ?? "Ejercicio"}
          </Text>
          {done && (
            <View className="bg-accent/15 border border-accent px-2 py-0.5 rounded-full">
              <Text className="text-accent text-[10px] font-bold uppercase tracking-wider">
                Hecho
              </Text>
            </View>
          )}
        </View>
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
