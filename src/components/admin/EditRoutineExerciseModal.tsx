import { useEffect, useState } from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native";
import { X, Pencil, Video, Trash2, CheckCircle2 } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import { Button } from "@/components/ui/Button";
import { upsertRoutineExercise } from "@/services/supabase/routines";
import { uploadExerciseVideo } from "@/services/supabase/storage";
import { useQueryClient } from "@tanstack/react-query";
import type { RoutineExercise } from "@/types/db";

type Props = {
  visible: boolean;
  onClose: () => void;
  exercise: RoutineExercise | null;
  /** Necesario para subir el video al path correcto (clients/{clientId}/...). */
  clientId: string | undefined;
};

export function EditRoutineExerciseModal({
  visible,
  onClose,
  exercise,
  clientId,
}: Props) {
  const qc = useQueryClient();
  const [sets, setSets] = useState("");
  const [reps, setReps] = useState("");
  const [rest, setRest] = useState("");
  const [weightHint, setWeightHint] = useState("");
  const [notes, setNotes] = useState("");

  // Video state: ruta actual guardada en BD + URI local recién elegido.
  const [currentVideoPath, setCurrentVideoPath] = useState<string | null>(null);
  const [pickedVideoUri, setPickedVideoUri] = useState<string | null>(null);
  const [videoCleared, setVideoCleared] = useState(false);

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible && exercise) {
      setSets(String(exercise.sets));
      setReps(exercise.reps);
      setRest(exercise.rest_seconds != null ? String(exercise.rest_seconds) : "");
      setWeightHint(exercise.weight_hint ?? "");
      setNotes(exercise.notes ?? "");
      setCurrentVideoPath(exercise.custom_video_url);
      setPickedVideoUri(null);
      setVideoCleared(false);
    }
  }, [visible, exercise]);

  const pickVideo = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 1,
    });
    if (!res.canceled && res.assets[0]) {
      setPickedVideoUri(res.assets[0].uri);
      setVideoCleared(false);
    }
  };

  const clearVideo = () => {
    setPickedVideoUri(null);
    setVideoCleared(true);
  };

  const onSave = async () => {
    if (!exercise) return;
    const parsedSets = parseInt(sets, 10);
    if (!Number.isFinite(parsedSets) || parsedSets <= 0) {
      Alert.alert("Series", "Debe ser un número mayor a 0.");
      return;
    }
    if (!reps.trim()) {
      Alert.alert("Reps", "Las repeticiones son obligatorias.");
      return;
    }
    setSaving(true);
    try {
      // Resuelve el valor final de custom_video_url.
      let finalVideoPath: string | null = currentVideoPath;
      if (videoCleared) finalVideoPath = null;
      if (pickedVideoUri && clientId) {
        finalVideoPath = await uploadExerciseVideo({
          clientId,
          exerciseId: exercise.exercise_id,
          fileUri: pickedVideoUri,
        });
      }

      await upsertRoutineExercise({
        id: exercise.id,
        routine_day_id: exercise.routine_day_id,
        exercise_id: exercise.exercise_id,
        order_index: exercise.order_index,
        sets: parsedSets,
        reps: reps.trim(),
        rest_seconds: rest ? parseInt(rest, 10) : null,
        weight_hint: weightHint.trim() || null,
        notes: notes.trim() || null,
        custom_video_url: finalVideoPath,
      });
      qc.invalidateQueries({
        queryKey: ["routine-day", exercise.routine_day_id, "exercises"],
      });
      qc.invalidateQueries({ queryKey: ["routine-exercise", exercise.id] });
      onClose();
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo guardar");
    } finally {
      setSaving(false);
    }
  };

  if (!exercise) return null;

  const videoStatus = videoCleared
    ? "removed"
    : pickedVideoUri
      ? "picked"
      : currentVideoPath
        ? "current"
        : "none";

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1 justify-end bg-black/60"
      >
        <View className="bg-bg rounded-t-3xl border-t border-border p-6 max-h-[92%]">
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-row items-center gap-3 flex-1">
              <View className="w-10 h-10 rounded-xl bg-accent/15 items-center justify-center">
                <Pencil color="#00E676" size={18} />
              </View>
              <View className="flex-1">
                <Text className="text-text-muted text-xs uppercase tracking-widest">
                  Editar
                </Text>
                <Text
                  className="text-text-primary text-lg font-bold"
                  numberOfLines={1}
                >
                  {exercise.exercise?.name ?? "Ejercicio"}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              className="w-10 h-10 rounded-full bg-surface items-center justify-center"
            >
              <X color="#F5F7FA" size={18} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View className="flex-row gap-3">
              <Field
                label="Series"
                value={sets}
                onChangeText={(v) => setSets(v.replace(/[^0-9]/g, ""))}
                keyboardType="number-pad"
              />
              <Field label="Reps" value={reps} onChangeText={setReps} placeholder="10-12" />
              <Field
                label="Desc. (s)"
                value={rest}
                onChangeText={(v) => setRest(v.replace(/[^0-9]/g, ""))}
                keyboardType="number-pad"
              />
            </View>

            <View className="h-3" />
            <Field
              label="Peso sugerido"
              value={weightHint}
              onChangeText={setWeightHint}
              placeholder="60% RM o 20 kg"
            />

            <View className="h-3" />
            <Text className="text-text-muted text-xs mb-1.5">Notas</Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Indicaciones para el cliente..."
              placeholderTextColor="#8A94A6"
              multiline
              className="bg-surface border border-border rounded-2xl px-4 py-3 text-text-primary min-h-[80px]"
            />

            <View className="h-4" />
            <Text className="text-text-muted text-xs uppercase tracking-widest font-bold mb-2">
              Video del ejercicio
            </Text>
            <Pressable onPress={pickVideo} className="active:opacity-80">
              <View className="bg-surface border border-border rounded-2xl p-4 flex-row items-center gap-3">
                <View
                  className={`w-12 h-12 rounded-xl items-center justify-center ${
                    videoStatus === "picked"
                      ? "bg-accent"
                      : videoStatus === "current"
                        ? "bg-accent/15"
                        : "bg-surface-2"
                  }`}
                >
                  {videoStatus === "picked" ? (
                    <CheckCircle2 color="#0B0F14" size={22} />
                  ) : (
                    <Video
                      color={videoStatus === "current" ? "#00E676" : "#8A94A6"}
                      size={22}
                    />
                  )}
                </View>
                <View className="flex-1">
                  <Text className="text-text-primary font-bold text-sm">
                    {videoStatus === "picked"
                      ? "Nuevo video listo para subir"
                      : videoStatus === "current"
                        ? "Video personalizado guardado"
                        : videoStatus === "removed"
                          ? "Se quitará el video al guardar"
                          : "Sin video personalizado"}
                  </Text>
                  <Text className="text-text-muted text-xs mt-0.5" numberOfLines={1}>
                    {videoStatus === "picked"
                      ? pickedVideoUri
                      : videoStatus === "current"
                        ? "Toca para reemplazar"
                        : "Toca para subir uno desde la galería"}
                  </Text>
                </View>
              </View>
            </Pressable>

            {(videoStatus === "current" || videoStatus === "picked") && (
              <Pressable
                onPress={clearVideo}
                className="mt-2 flex-row items-center justify-center py-2 active:opacity-70"
              >
                <Trash2 color="#FF3D71" size={16} />
                <Text className="text-accent-alt text-sm font-semibold ml-2">
                  Quitar video personalizado
                </Text>
              </Pressable>
            )}

            <View className="h-5" />
            {saving ? (
              <View className="items-center py-3">
                <ActivityIndicator color="#00E676" />
                {pickedVideoUri && (
                  <Text className="text-text-muted text-xs mt-2">Subiendo video…</Text>
                )}
              </View>
            ) : (
              <>
                <Button label="Guardar cambios" onPress={onSave} />
                <View className="h-2" />
                <Button label="Cancelar" variant="secondary" onPress={onClose} />
              </>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "number-pad";
}) {
  return (
    <View className="flex-1">
      <Text className="text-text-muted text-xs mb-1.5">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#8A94A6"
        keyboardType={keyboardType}
        className="bg-surface border border-border rounded-2xl px-4 py-3 text-text-primary"
      />
    </View>
  );
}
