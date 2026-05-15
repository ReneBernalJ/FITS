import { View, Text, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useActiveDiet, useDietMeals } from "@/hooks/useDiet";
import { Card } from "@/components/ui/Card";
import type { MealType } from "@/types/db";

const MEAL_LABEL: Record<MealType, string> = {
  desayuno: "Desayuno",
  colacion_am: "Colación AM",
  comida: "Comida",
  colacion_pm: "Colación PM",
  cena: "Cena",
};

export default function EditClientDiet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: diet, isLoading } = useActiveDiet(id);
  const { data: meals } = useDietMeals(diet?.id);

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="px-4 py-2 flex-row items-center">
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-surface items-center justify-center"
        >
          <ChevronLeft color="#F5F7FA" size={22} />
        </Pressable>
        <Text className="text-text-primary text-lg font-bold ml-2">Editar dieta</Text>
      </View>

      {isLoading && <ActivityIndicator color="#00E676" />}

      <ScrollView contentContainerStyle={{ padding: 24, gap: 12 }}>
        {!diet ? (
          <Card>
            <Text className="text-text-muted">
              Sin plan de alimentación activo. (Crea uno desde un formulario futuro.)
            </Text>
          </Card>
        ) : (
          <>
            <Card>
              <Text className="text-text-muted text-xs uppercase">Plan</Text>
              <Text className="text-text-primary text-xl font-bold mt-1">
                {diet.name}
              </Text>
              {diet.total_kcal && (
                <Text className="text-accent mt-1">{diet.total_kcal} kcal / día</Text>
              )}
            </Card>
            {meals?.map((m) => (
              <Card key={m.id}>
                <Text className="text-accent text-xs uppercase tracking-widest font-bold">
                  {MEAL_LABEL[m.meal_type]}
                </Text>
                <Text className="text-text-primary mt-1 leading-6">{m.description}</Text>
              </Card>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
