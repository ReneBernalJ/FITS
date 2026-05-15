import { View, Text, ScrollView, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/hooks/useAuth";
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

export default function DietScreen() {
  const { profile } = useAuth();
  const { data: diet, isLoading } = useActiveDiet(profile?.id);
  const { data: meals } = useDietMeals(diet?.id);

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View className="px-6 pt-4 pb-6">
          <Text className="text-text-muted text-sm uppercase tracking-widest">
            Plan de alimentación
          </Text>
          <Text className="text-text-primary text-3xl font-bold mt-1">
            {diet?.name ?? "Sin plan asignado"}
          </Text>
          {diet?.total_kcal && (
            <Text className="text-accent mt-1 font-semibold">
              {diet.total_kcal} kcal / día
            </Text>
          )}
        </View>

        {isLoading && <ActivityIndicator color="#00E676" />}

        <View className="px-6 gap-3">
          {meals?.map((m) => (
            <Card key={m.id}>
              <Text className="text-accent text-xs uppercase tracking-widest font-bold">
                {MEAL_LABEL[m.meal_type]}
              </Text>
              <Text className="text-text-primary text-base mt-1 leading-6">
                {m.description}
              </Text>
              <View className="flex-row gap-3 mt-3">
                {m.kcal != null && <Macro label="kcal" value={m.kcal} />}
                {m.protein_g != null && <Macro label="P" value={`${m.protein_g}g`} />}
                {m.carbs_g != null && <Macro label="C" value={`${m.carbs_g}g`} />}
                {m.fat_g != null && <Macro label="G" value={`${m.fat_g}g`} />}
              </View>
            </Card>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Macro({ label, value }: { label: string; value: number | string }) {
  return (
    <View className="bg-bg px-2 py-1 rounded-md border border-border">
      <Text className="text-text-muted text-[10px] uppercase">{label}</Text>
      <Text className="text-text-primary text-sm font-bold">{value}</Text>
    </View>
  );
}
