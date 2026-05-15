import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft, Plus, Trash2, Pencil, Save } from "lucide-react-native";
import {
  useActiveDiet,
  useCreateDiet,
  useDeleteDietMeal,
  useDietMeals,
  useUpdateDiet,
  useUpsertDietMeal,
} from "@/hooks/useDiet";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { DietMeal, MealType } from "@/types/db";

const MEAL_LABEL: Record<MealType, string> = {
  desayuno: "Desayuno",
  colacion_am: "Colación AM",
  comida: "Comida",
  colacion_pm: "Colación PM",
  cena: "Cena",
};
const MEAL_ORDER: MealType[] = [
  "desayuno",
  "colacion_am",
  "comida",
  "colacion_pm",
  "cena",
];

export default function EditClientDiet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { data: diet, isLoading } = useActiveDiet(id);
  const { data: meals } = useDietMeals(diet?.id);

  const [name, setName] = useState("");
  const [kcal, setKcal] = useState("");
  const [editingMeal, setEditingMeal] = useState<Partial<DietMeal> | null>(null);

  const createDiet = useCreateDiet(id);
  const updateDiet = useUpdateDiet(id);
  const upsertMeal = useUpsertDietMeal(diet?.id);
  const deleteMeal = useDeleteDietMeal(diet?.id);

  useEffect(() => {
    setName(diet?.name ?? "");
    setKcal(diet?.total_kcal != null ? String(diet.total_kcal) : "");
  }, [diet?.id, diet?.name, diet?.total_kcal]);

  const onCreate = async () => {
    if (!name.trim()) return;
    try {
      await createDiet.mutateAsync({
        name: name.trim(),
        totalKcal: kcal ? parseInt(kcal, 10) : null,
      });
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo crear");
    }
  };

  const onSaveDiet = () => {
    if (!diet) return;
    updateDiet.mutate({
      id: diet.id,
      patch: {
        name: name.trim() || diet.name,
        total_kcal: kcal ? parseInt(kcal, 10) : null,
      },
    });
  };

  const onSaveMeal = async () => {
    if (!editingMeal || !diet) return;
    if (!editingMeal.description?.trim() || !editingMeal.meal_type) {
      Alert.alert("Faltan datos", "Tipo y descripción son obligatorios.");
      return;
    }
    try {
      await upsertMeal.mutateAsync({
        id: editingMeal.id,
        diet_id: diet.id,
        meal_type: editingMeal.meal_type,
        description: editingMeal.description.trim(),
        kcal: editingMeal.kcal ?? null,
        protein_g: editingMeal.protein_g ?? null,
        carbs_g: editingMeal.carbs_g ?? null,
        fat_g: editingMeal.fat_g ?? null,
        order_index:
          editingMeal.order_index ?? MEAL_ORDER.indexOf(editingMeal.meal_type),
      });
      setEditingMeal(null);
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo guardar");
    }
  };

  // ── Empty state ────────────────────────────────────────────────
  if (!isLoading && !diet) {
    return (
      <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
        <Header title="Nuevo plan" onBack={() => router.back()} />
        <View className="px-6 mt-8 gap-4">
          <Text className="text-text-primary text-2xl font-bold">
            Crea el plan de alimentación
          </Text>
          <Input
            label="Nombre del plan"
            placeholder="Volumen Mayo 2026"
            value={name}
            onChangeText={setName}
          />
          <Input
            label="Total kcal (opcional)"
            value={kcal}
            onChangeText={setKcal}
            keyboardType="number-pad"
            placeholder="2500"
          />
          <Button
            label="Crear plan"
            loading={createDiet.isPending}
            disabled={!name.trim()}
            onPress={onCreate}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <Header title="Editar dieta" onBack={() => router.back()} />

      {isLoading && <ActivityIndicator color="#00E676" />}

      <ScrollView contentContainerStyle={{ padding: 24, gap: 14 }}>
        <Card>
          <Input label="Nombre del plan" value={name} onChangeText={setName} />
          <View className="h-3" />
          <Input
            label="Total kcal"
            value={kcal}
            onChangeText={setKcal}
            keyboardType="number-pad"
          />
          <View className="h-3" />
          <Button label="Guardar plan" onPress={onSaveDiet} loading={updateDiet.isPending} />
        </Card>

        <View className="flex-row items-center justify-between mt-2">
          <Text className="text-text-primary text-lg font-bold">Comidas</Text>
          <Pressable
            onPress={() =>
              setEditingMeal({
                meal_type: "desayuno",
                description: "",
              })
            }
            className="w-10 h-10 rounded-full bg-accent items-center justify-center"
          >
            <Plus color="#0B0F14" size={22} />
          </Pressable>
        </View>

        {meals?.length ? (
          meals.map((m) => (
            <Card key={m.id} className="flex-row">
              <View className="flex-1">
                <Text className="text-accent text-xs uppercase tracking-widest font-bold">
                  {MEAL_LABEL[m.meal_type]}
                </Text>
                <Text className="text-text-primary mt-1 leading-6">{m.description}</Text>
                <View className="flex-row gap-2 mt-2">
                  {m.kcal != null && <Tag label={`${m.kcal} kcal`} />}
                  {m.protein_g != null && <Tag label={`P ${m.protein_g}g`} />}
                  {m.carbs_g != null && <Tag label={`C ${m.carbs_g}g`} />}
                  {m.fat_g != null && <Tag label={`G ${m.fat_g}g`} />}
                </View>
              </View>
              <View className="gap-2 ml-2">
                <Pressable
                  onPress={() => setEditingMeal(m)}
                  className="w-9 h-9 items-center justify-center"
                >
                  <Pencil color="#8A94A6" size={18} />
                </Pressable>
                <Pressable
                  onPress={() =>
                    Alert.alert("Eliminar", "¿Borrar esta comida?", [
                      { text: "Cancelar", style: "cancel" },
                      {
                        text: "Eliminar",
                        style: "destructive",
                        onPress: () => deleteMeal.mutate(m.id),
                      },
                    ])
                  }
                  className="w-9 h-9 items-center justify-center"
                >
                  <Trash2 color="#FF3D71" size={18} />
                </Pressable>
              </View>
            </Card>
          ))
        ) : (
          <Card>
            <Text className="text-text-muted text-center">Aún no hay comidas.</Text>
          </Card>
        )}
      </ScrollView>

      <MealEditorModal
        meal={editingMeal}
        onChange={setEditingMeal}
        onClose={() => setEditingMeal(null)}
        onSave={onSaveMeal}
        saving={upsertMeal.isPending}
      />
    </SafeAreaView>
  );
}

function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View className="px-4 py-2 flex-row items-center">
      <Pressable
        onPress={onBack}
        className="w-10 h-10 rounded-full bg-surface items-center justify-center"
      >
        <ChevronLeft color="#F5F7FA" size={22} />
      </Pressable>
      <Text className="text-text-primary text-lg font-bold ml-2">{title}</Text>
    </View>
  );
}

function Tag({ label }: { label: string }) {
  return (
    <View className="bg-bg border border-border px-2 py-1 rounded-md">
      <Text className="text-text-muted text-xs">{label}</Text>
    </View>
  );
}

function MealEditorModal({
  meal,
  onChange,
  onClose,
  onSave,
  saving,
}: {
  meal: Partial<DietMeal> | null;
  onChange: (m: Partial<DietMeal> | null) => void;
  onClose: () => void;
  onSave: () => void;
  saving: boolean;
}) {
  if (!meal) return null;
  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1 justify-end bg-black/60"
      >
        <View className="bg-bg rounded-t-3xl border-t border-border p-6 gap-3 max-h-[90%]">
          <View className="flex-row items-center justify-between">
            <Text className="text-text-primary text-xl font-bold">
              {meal.id ? "Editar comida" : "Nueva comida"}
            </Text>
            <Pressable onPress={onSave} disabled={saving}>
              <Save color="#00E676" size={22} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text className="text-text-muted text-xs mb-2">Tipo</Text>
            <View className="flex-row flex-wrap gap-2 mb-3">
              {MEAL_ORDER.map((t) => (
                <Pressable
                  key={t}
                  onPress={() => onChange({ ...meal, meal_type: t })}
                  className={`px-3 py-2 rounded-xl border ${
                    meal.meal_type === t
                      ? "bg-accent border-accent"
                      : "bg-surface border-border"
                  }`}
                >
                  <Text
                    className={
                      meal.meal_type === t
                        ? "text-bg font-bold text-xs"
                        : "text-text-primary text-xs"
                    }
                  >
                    {MEAL_LABEL[t]}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text className="text-text-muted text-xs mb-1.5">Descripción</Text>
            <TextInput
              value={meal.description ?? ""}
              onChangeText={(v) => onChange({ ...meal, description: v })}
              placeholder="150g pollo + 100g arroz + ensalada"
              placeholderTextColor="#8A94A6"
              multiline
              className="bg-surface border border-border rounded-2xl px-4 py-3 text-text-primary min-h-[80px]"
            />

            <View className="flex-row gap-3 mt-3">
              <NumericField
                label="kcal"
                value={meal.kcal}
                onChange={(v) => onChange({ ...meal, kcal: v })}
              />
              <NumericField
                label="Proteína (g)"
                value={meal.protein_g}
                onChange={(v) => onChange({ ...meal, protein_g: v })}
              />
            </View>
            <View className="flex-row gap-3 mt-3">
              <NumericField
                label="Carbohidratos (g)"
                value={meal.carbs_g}
                onChange={(v) => onChange({ ...meal, carbs_g: v })}
              />
              <NumericField
                label="Grasa (g)"
                value={meal.fat_g}
                onChange={(v) => onChange({ ...meal, fat_g: v })}
              />
            </View>

            <View className="h-4" />
            <Button label="Guardar" onPress={onSave} loading={saving} />
            <View className="h-2" />
            <Button label="Cancelar" variant="secondary" onPress={onClose} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function NumericField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | null | undefined;
  onChange: (v: number | null) => void;
}) {
  return (
    <View className="flex-1">
      <Text className="text-text-muted text-xs mb-1.5">{label}</Text>
      <TextInput
        value={value != null ? String(value) : ""}
        onChangeText={(v) => {
          if (!v) return onChange(null);
          const n = parseInt(v, 10);
          if (!Number.isNaN(n)) onChange(n);
        }}
        keyboardType="number-pad"
        placeholderTextColor="#8A94A6"
        className="bg-surface border border-border rounded-2xl px-4 py-3 text-text-primary"
      />
    </View>
  );
}
