import { useMemo, useState } from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  TextInput,
  FlatList,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { X, Search, Plus } from "lucide-react-native";
import { Button } from "@/components/ui/Button";
import { useCreateExercise, useExercises } from "@/hooks/useExercises";
import type { Exercise } from "@/types/db";

type Props = {
  visible: boolean;
  onClose: () => void;
  onPick: (exercise: Exercise) => void;
};

export function ExercisePicker({ visible, onClose, onPick }: Props) {
  const { data, isLoading } = useExercises();
  const createEx = useCreateExercise();
  const [q, setQ] = useState("");
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newMuscle, setNewMuscle] = useState("");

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

  const onCreate = async () => {
    if (!newName.trim()) return;
    try {
      const created = await createEx.mutateAsync({
        name: newName.trim(),
        muscleGroup: newMuscle.trim() || null,
      });
      setNewName("");
      setNewMuscle("");
      setCreating(false);
      onPick(created);
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo crear");
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1 justify-end bg-black/60"
      >
        <View className="bg-bg rounded-t-3xl border-t border-border max-h-[90%]">
          <View className="flex-row items-center justify-between p-5 pb-3">
            <Text className="text-text-primary text-xl font-bold">
              {creating ? "Nuevo ejercicio" : "Elige un ejercicio"}
            </Text>
            <Pressable
              onPress={onClose}
              className="w-10 h-10 rounded-full bg-surface items-center justify-center"
            >
              <X color="#F5F7FA" size={18} />
            </Pressable>
          </View>

          {creating ? (
            <View className="px-5 pb-6 gap-3">
              <View>
                <Text className="text-text-muted text-xs mb-1.5">Nombre</Text>
                <TextInput
                  value={newName}
                  onChangeText={setNewName}
                  placeholder="Press inclinado con mancuernas"
                  placeholderTextColor="#8A94A6"
                  className="bg-surface border border-border rounded-2xl px-4 py-3 text-text-primary"
                />
              </View>
              <View>
                <Text className="text-text-muted text-xs mb-1.5">Grupo muscular</Text>
                <TextInput
                  value={newMuscle}
                  onChangeText={setNewMuscle}
                  placeholder="Pecho"
                  placeholderTextColor="#8A94A6"
                  className="bg-surface border border-border rounded-2xl px-4 py-3 text-text-primary"
                />
              </View>
              <Text className="text-text-muted text-[11px] leading-4">
                Descripción y video genérico se pueden añadir luego desde
                Ejercicios → Editar.
              </Text>
              <Button
                label="Crear y elegir"
                onPress={onCreate}
                loading={createEx.isPending}
                disabled={!newName.trim()}
              />
              <Button
                label="Volver al listado"
                variant="secondary"
                onPress={() => setCreating(false)}
              />
            </View>
          ) : (
            <>
              <View className="px-5 pb-3">
                <View className="flex-row items-center bg-surface border border-border rounded-2xl px-3">
                  <Search color="#8A94A6" size={18} />
                  <TextInput
                    value={q}
                    onChangeText={setQ}
                    placeholder="Buscar ejercicio o grupo muscular..."
                    placeholderTextColor="#8A94A6"
                    className="flex-1 py-3 px-2 text-text-primary"
                  />
                </View>

                <Pressable
                  onPress={() => setCreating(true)}
                  className="mt-3 bg-accent rounded-2xl px-4 py-3 flex-row items-center justify-center active:opacity-80"
                >
                  <Plus color="#0B0F14" size={18} />
                  <Text className="text-bg font-bold ml-2">Crear ejercicio nuevo</Text>
                </Pressable>
              </View>

              {isLoading ? (
                <ActivityIndicator color="#00E676" className="mt-4 mb-6" />
              ) : (
                <FlatList
                  data={filtered}
                  keyExtractor={(it) => it.id}
                  contentContainerStyle={{
                    paddingHorizontal: 20,
                    paddingBottom: 32,
                    gap: 8,
                  }}
                  ListEmptyComponent={
                    <Text className="text-text-muted text-center mt-6 px-6">
                      No hay ejercicios que coincidan. Crea uno nuevo arriba.
                    </Text>
                  }
                  renderItem={({ item }) => (
                    <Pressable
                      onPress={() => onPick(item)}
                      className="bg-surface border border-border rounded-2xl px-4 py-3 active:opacity-80"
                    >
                      <Text
                        className="text-text-primary font-semibold"
                        numberOfLines={1}
                      >
                        {item.name}
                      </Text>
                      {item.muscle_group && (
                        <Text className="text-accent text-[11px] uppercase tracking-wider mt-0.5">
                          {item.muscle_group}
                        </Text>
                      )}
                    </Pressable>
                  )}
                />
              )}
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
