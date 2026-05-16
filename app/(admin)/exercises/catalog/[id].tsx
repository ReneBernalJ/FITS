import { View, Text, Pressable, ScrollView, Alert, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { CatalogForm } from "@/components/admin/CatalogForm";
import {
  useDeleteExercise,
  useExercise,
  useUpdateExercise,
} from "@/hooks/useExercises";

export default function EditCatalogExercise() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data, isLoading } = useExercise(id);
  const update = useUpdateExercise();
  const del = useDeleteExercise();

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="px-4 py-2 flex-row items-center">
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-surface items-center justify-center"
        >
          <ChevronLeft color="#F5F7FA" size={22} />
        </Pressable>
        <Text className="text-text-primary text-lg font-bold ml-2">
          Editar ejercicio
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 48 }}>
        {isLoading || !data ? (
          <ActivityIndicator color="#00E676" />
        ) : (
          <CatalogForm
            initial={data}
            saving={update.isPending}
            deleting={del.isPending}
            onSave={async (v) => {
              try {
                await update.mutateAsync({
                  id: data.id,
                  patch: {
                    name: v.name,
                    muscle_group: v.muscleGroup || null,
                    description: v.description || null,
                    video_url: v.videoUrl || null,
                  },
                });
                router.back();
              } catch (e: any) {
                Alert.alert("Error", e?.message ?? "No se pudo guardar");
              }
            }}
            onDelete={async () => {
              try {
                await del.mutateAsync(data.id);
                router.back();
              } catch (e: any) {
                Alert.alert(
                  "No se puede eliminar",
                  e?.message ?? "Está en uso en alguna rutina.",
                );
              }
            }}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
