import { View, Text, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { ExerciseHistory } from "@/components/exercise/ExerciseHistory";
import { useRoutineExercise } from "@/hooks/useRoutine";
import { useClient } from "@/hooks/useClients";

export default function AdminExerciseHistory() {
  const { id, exId } = useLocalSearchParams<{ id: string; exId: string }>();
  const router = useRouter();
  const { data: client } = useClient(id);
  const { data: ex } = useRoutineExercise(exId);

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
          <Text className="text-text-muted text-xs">{client?.full_name ?? ""}</Text>
          <Text className="text-text-primary text-lg font-bold" numberOfLines={1}>
            {ex?.exercise?.name ?? "Ejercicio"}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 48 }}>
        <ExerciseHistory clientId={id} routineExerciseId={exId} />
      </ScrollView>
    </SafeAreaView>
  );
}
