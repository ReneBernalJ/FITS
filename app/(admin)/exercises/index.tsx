import { View, Text, FlatList, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/services/supabase/client";
import { Card } from "@/components/ui/Card";
import type { Exercise } from "@/types/db";

async function listExercises(): Promise<Exercise[]> {
  const { data, error } = await supabase
    .from("exercises")
    .select("*")
    .order("name");
  if (error) throw error;
  return data ?? [];
}

export default function ExercisesCatalog() {
  const { data, isLoading } = useQuery({ queryKey: ["exercises"], queryFn: listExercises });

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="px-6 pt-4 pb-3">
        <Text className="text-text-primary text-3xl font-bold">Catálogo</Text>
        <Text className="text-text-muted text-sm">Ejercicios disponibles</Text>
      </View>
      {isLoading ? (
        <ActivityIndicator color="#00E676" />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(it) => it.id}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 32, gap: 10 }}
          renderItem={({ item }) => (
            <Card>
              <Text className="text-text-primary font-bold">{item.name}</Text>
              {item.muscle_group && (
                <Text className="text-text-muted text-xs uppercase mt-1">
                  {item.muscle_group}
                </Text>
              )}
            </Card>
          )}
        />
      )}
    </SafeAreaView>
  );
}
