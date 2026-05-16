import { useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Pressable,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Plus, Search, ChevronRight, Video } from "lucide-react-native";
import { useExercises } from "@/hooks/useExercises";

export default function ExercisesCatalog() {
  const router = useRouter();
  const { data, isLoading } = useExercises();
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    if (!data) return [];
    const term = q.trim().toLowerCase();
    if (!term) return data;
    return data.filter(
      (e) =>
        e.name.toLowerCase().includes(term) ||
        e.muscle_group?.toLowerCase().includes(term),
    );
  }, [data, q]);

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="px-6 pt-4 pb-3 gap-3">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-text-primary text-3xl font-bold">Catálogo</Text>
            <Text className="text-text-muted text-sm">
              {data?.length ?? 0} ejercicios
            </Text>
          </View>
          <Pressable
            onPress={() => router.push("/(admin)/exercises/catalog/new")}
            className="w-11 h-11 rounded-full bg-accent items-center justify-center active:opacity-80"
          >
            <Plus color="#0B0F14" size={24} />
          </Pressable>
        </View>

        <View className="flex-row items-center bg-surface border border-border rounded-2xl px-3">
          <Search color="#8A94A6" size={18} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Buscar..."
            placeholderTextColor="#8A94A6"
            className="flex-1 py-3 px-2 text-text-primary"
          />
        </View>
      </View>

      {isLoading ? (
        <ActivityIndicator color="#00E676" />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(it) => it.id}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 32, gap: 8 }}
          ListEmptyComponent={
            <View className="items-center mt-12 px-6">
              <Text className="text-text-muted text-center">
                {q ? "Sin resultados." : "Toca + para crear tu primer ejercicio."}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/(admin)/exercises/catalog/${item.id}`)}
              className="bg-surface border border-border rounded-2xl px-4 py-3 flex-row items-center active:opacity-80"
            >
              <View className="flex-1">
                <Text className="text-text-primary font-bold" numberOfLines={1}>
                  {item.name}
                </Text>
                <View className="flex-row items-center gap-2 mt-1">
                  {item.muscle_group && (
                    <Text className="text-accent text-[10px] uppercase tracking-wider font-bold">
                      {item.muscle_group}
                    </Text>
                  )}
                  {item.video_url && (
                    <View className="flex-row items-center gap-1">
                      <Video color="#8A94A6" size={11} />
                      <Text className="text-text-muted text-[10px]">video genérico</Text>
                    </View>
                  )}
                </View>
              </View>
              <ChevronRight color="#8A94A6" size={18} />
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}
