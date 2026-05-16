import { View, Text, Pressable, ScrollView, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { CatalogForm } from "@/components/admin/CatalogForm";
import { useCreateExercise } from "@/hooks/useExercises";

export default function NewCatalogExercise() {
  const router = useRouter();
  const createEx = useCreateExercise();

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
          Nuevo ejercicio
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 48 }}>
        <CatalogForm
          saving={createEx.isPending}
          onSave={async (v) => {
            try {
              await createEx.mutateAsync({
                name: v.name,
                muscleGroup: v.muscleGroup || null,
                description: v.description || null,
                videoUrl: v.videoUrl || null,
              });
              router.back();
            } catch (e: any) {
              Alert.alert("Error", e?.message ?? "No se pudo crear");
            }
          }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
