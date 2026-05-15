import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  Alert,
  Switch,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft, Plus, Trash2, GripVertical, Save, Pencil } from "lucide-react-native";
import DraggableFlatList, {
  ScaleDecorator,
  type RenderItemParams,
} from "react-native-draggable-flatlist";
import {
  useActiveRoutine,
  useCreateRoutine,
  useDayExercises,
  useReorderExercises,
  useRoutineDays,
  useUpdateRoutineDay,
} from "@/hooks/useRoutine";
import { deleteRoutineExercise } from "@/services/supabase/routines";
import { WeekdayCarousel } from "@/components/routine/WeekdayCarousel";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { EditRoutineExerciseModal } from "@/components/admin/EditRoutineExerciseModal";
import { useQueryClient } from "@tanstack/react-query";
import { WEEKDAYS, type RoutineExercise } from "@/types/db";
import { useAuth } from "@/hooks/useAuth";

export default function EditClientRoutine() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const { profile } = useAuth();
  const [selected, setSelected] = useState(1);
  const [newRoutineName, setNewRoutineName] = useState("");
  const [dayTitle, setDayTitle] = useState("");
  const [editing, setEditing] = useState<RoutineExercise | null>(null);

  const { data: routine, isLoading } = useActiveRoutine(id);
  const { data: days } = useRoutineDays(routine?.id);
  const day = useMemo(
    () => days?.find((d) => d.weekday === selected),
    [days, selected],
  );
  const { data: exercises } = useDayExercises(day?.id);

  const createRoutine = useCreateRoutine(id);
  const updateDay = useUpdateRoutineDay(routine?.id);
  const reorder = useReorderExercises(day?.id);

  // Sincroniza el input local con el título guardado del día.
  useEffect(() => {
    setDayTitle(day?.title ?? "");
  }, [day?.id, day?.title]);

  const onCreateRoutine = async () => {
    if (!newRoutineName.trim() || !profile?.id) return;
    try {
      await createRoutine.mutateAsync({
        name: newRoutineName.trim(),
        createdBy: profile.id,
      });
      setNewRoutineName("");
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo crear la rutina");
    }
  };

  const onSaveDayTitle = () => {
    if (!day) return;
    updateDay.mutate({ id: day.id, patch: { title: dayTitle.trim() || null } });
  };

  const onToggleRestDay = (rest: boolean) => {
    if (!day) return;
    updateDay.mutate({ id: day.id, patch: { rest_day: rest } });
  };

  const onDelete = (item: RoutineExercise) => {
    Alert.alert(
      "Eliminar ejercicio",
      `¿Quitar "${item.exercise?.name ?? "este ejercicio"}" del día?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            await deleteRoutineExercise(item.id);
            qc.invalidateQueries({
              queryKey: ["routine-day", day?.id, "exercises"],
            });
          },
        },
      ],
    );
  };

  const onDragEnd = ({ data }: { data: RoutineExercise[] }) => {
    // Optimistic: actualiza la caché local antes de mandar a la red.
    qc.setQueryData(["routine-day", day?.id, "exercises"], data);
    reorder.mutate(
      data.map((item, idx) => ({ id: item.id, order_index: idx })),
    );
  };

  // ── Empty state: aún no hay rutina ───────────────────────────────
  if (!isLoading && !routine) {
    return (
      <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
        <View className="px-4 py-2 flex-row items-center">
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full bg-surface items-center justify-center"
          >
            <ChevronLeft color="#F5F7FA" size={22} />
          </Pressable>
          <Text className="text-text-primary text-lg font-bold ml-2">Nueva rutina</Text>
        </View>

        <View className="px-6 mt-8 gap-4">
          <Text className="text-text-primary text-2xl font-bold">
            Crea la rutina del cliente
          </Text>
          <Text className="text-text-muted">
            Se generarán los 7 días automáticamente para que puedas asignar ejercicios.
          </Text>
          <Input
            label="Nombre de la rutina"
            placeholder="Hipertrofia Mayo 2026"
            value={newRoutineName}
            onChangeText={setNewRoutineName}
          />
          <Button
            label="Crear rutina"
            loading={createRoutine.isPending}
            disabled={!newRoutineName.trim()}
            onPress={onCreateRoutine}
          />
        </View>
      </SafeAreaView>
    );
  }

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
          <Text className="text-text-primary text-lg font-bold" numberOfLines={1}>
            {routine?.name}
          </Text>
          <Text className="text-text-muted text-xs">Editar rutina</Text>
        </View>
      </View>

      <View className="mt-2">
        <WeekdayCarousel selected={selected} today={0} onSelect={setSelected} />
      </View>

      {/* Editor de día */}
      <View className="px-6 mt-5 gap-3">
        <View className="flex-row items-end gap-2">
          <View className="flex-1">
            <Text className="text-text-muted text-xs mb-1.5">
              Título del {WEEKDAYS.find((d) => d.id === selected)?.long}
            </Text>
            <TextInput
              value={dayTitle}
              onChangeText={setDayTitle}
              placeholder="Pecho y Tríceps"
              placeholderTextColor="#8A94A6"
              className="bg-surface border border-border rounded-2xl px-4 py-3 text-text-primary"
            />
          </View>
          <Pressable
            onPress={onSaveDayTitle}
            disabled={updateDay.isPending}
            className="w-12 h-12 rounded-2xl bg-surface-2 border border-border items-center justify-center"
          >
            <Save color="#00E676" size={20} />
          </Pressable>
        </View>

        <View className="flex-row items-center justify-between bg-surface border border-border rounded-2xl px-4 py-3">
          <Text className="text-text-primary font-medium">Día de descanso</Text>
          <Switch
            value={!!day?.rest_day}
            onValueChange={onToggleRestDay}
            trackColor={{ false: "#252C37", true: "#00E676" }}
            thumbColor="#F5F7FA"
          />
        </View>
      </View>

      {/* Lista de ejercicios con drag-and-drop */}
      <View className="px-6 mt-6 mb-2 flex-row items-center justify-between">
        <Text className="text-text-primary text-lg font-bold">Ejercicios</Text>
        <Pressable
          onPress={() =>
            router.push(
              `/(admin)/exercises/new?routineDayId=${day?.id ?? ""}&clientId=${id}`,
            )
          }
          disabled={!day || day.rest_day}
          className={`w-10 h-10 rounded-full items-center justify-center ${
            !day || day.rest_day ? "bg-surface-2" : "bg-accent"
          }`}
        >
          <Plus color={!day || day.rest_day ? "#8A94A6" : "#0B0F14"} size={22} />
        </Pressable>
      </View>

      {isLoading ? (
        <ActivityIndicator color="#00E676" />
      ) : day?.rest_day ? (
        <View className="px-6">
          <Card>
            <Text className="text-text-muted text-center">
              Día marcado como descanso. Desactívalo para añadir ejercicios.
            </Text>
          </Card>
        </View>
      ) : exercises && exercises.length > 0 ? (
        <DraggableFlatList
          data={exercises}
          keyExtractor={(it) => it.id}
          onDragEnd={onDragEnd}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 32, gap: 10 }}
          renderItem={({ item, drag, isActive }: RenderItemParams<RoutineExercise>) => (
            <ScaleDecorator>
              <View
                className={`flex-row items-center bg-surface border rounded-2xl pl-1 pr-1 ${
                  isActive ? "border-accent" : "border-border"
                }`}
              >
                <Pressable
                  onLongPress={drag}
                  delayLongPress={120}
                  className="px-2 py-4"
                  hitSlop={6}
                >
                  <GripVertical color="#8A94A6" size={20} />
                </Pressable>
                <Pressable
                  onPress={() => setEditing(item)}
                  className="flex-1 py-3 active:opacity-70"
                >
                  <Text className="text-text-primary font-bold" numberOfLines={1}>
                    {item.exercise?.name}
                  </Text>
                  <Text className="text-accent text-xs mt-1 font-semibold">
                    {item.sets} × {item.reps}
                    {item.rest_seconds ? ` • ${item.rest_seconds}s desc.` : ""}
                  </Text>
                  {item.weight_hint && (
                    <Text className="text-text-muted text-xs mt-0.5">
                      {item.weight_hint}
                    </Text>
                  )}
                </Pressable>
                <Pressable
                  onPress={() => setEditing(item)}
                  className="w-10 h-10 items-center justify-center"
                  hitSlop={4}
                >
                  <Pencil color="#8A94A6" size={18} />
                </Pressable>
                <Pressable
                  onPress={() => onDelete(item)}
                  className="w-10 h-10 items-center justify-center"
                  hitSlop={4}
                >
                  <Trash2 color="#FF3D71" size={20} />
                </Pressable>
              </View>
            </ScaleDecorator>
          )}
        />
      ) : (
        <View className="px-6">
          <Card>
            <Text className="text-text-muted text-center">
              Sin ejercicios para este día. Toca + para añadir.
            </Text>
          </Card>
        </View>
      )}

      <EditRoutineExerciseModal
        visible={!!editing}
        exercise={editing}
        clientId={id}
        onClose={() => setEditing(null)}
      />
    </SafeAreaView>
  );
}
