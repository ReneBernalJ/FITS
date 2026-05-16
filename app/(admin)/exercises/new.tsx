import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft, Video, ChevronRight } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { supabase } from "@/services/supabase/client";
import { uploadExerciseVideo } from "@/services/supabase/storage";
import { upsertRoutineExercise } from "@/services/supabase/routines";
import { ExercisePicker } from "@/components/admin/ExercisePicker";
import type { Exercise } from "@/types/db";

export default function NewExerciseAssignment() {
  const router = useRouter();
  const { routineDayId, clientId } = useLocalSearchParams<{
    routineDayId?: string;
    clientId?: string;
  }>();

  const [picked, setPicked] = useState<Exercise | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [sets, setSets] = useState("4");
  const [reps, setReps] = useState("10-12");
  const [rest, setRest] = useState("60");
  const [weightHint, setWeightHint] = useState("");
  const [notes, setNotes] = useState("");
  const [videoUri, setVideoUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const pickVideo = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 1,
    });
    if (!res.canceled && res.assets[0]) {
      setVideoUri(res.assets[0].uri);
    }
  };

  const onSave = async () => {
    if (!picked) {
      Alert.alert("Elige un ejercicio", "Selecciona uno del catálogo primero.");
      return;
    }
    if (!routineDayId || !clientId) {
      Alert.alert("Error", "Faltan parámetros de la rutina.");
      return;
    }
    setSaving(true);
    try {
      let customPath: string | null = null;
      if (videoUri) {
        customPath = await uploadExerciseVideo({
          clientId,
          exerciseId: picked.id,
          fileUri: videoUri,
        });
      }
      const { count } = await supabase
        .from("routine_exercises")
        .select("*", { count: "exact", head: true })
        .eq("routine_day_id", routineDayId);
      await upsertRoutineExercise({
        routine_day_id: routineDayId,
        exercise_id: picked.id,
        sets: parseInt(sets, 10) || 0,
        reps,
        rest_seconds: rest ? parseInt(rest, 10) : null,
        weight_hint: weightHint || null,
        notes: notes || null,
        custom_video_url: customPath,
        order_index: count ?? 0,
      });
      router.back();
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo guardar");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="px-4 py-2 flex-row items-center">
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-surface items-center justify-center"
        >
          <ChevronLeft color="#F5F7FA" size={22} />
        </Pressable>
        <Text className="text-text-primary text-lg font-bold ml-2">Asignar ejercicio</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 24, gap: 14 }}>
        <Pressable onPress={() => setPickerOpen(true)} className="active:opacity-80">
          <Card className="flex-row items-center">
            <View className="flex-1">
              <Text className="text-text-muted text-xs uppercase tracking-widest font-bold">
                Ejercicio
              </Text>
              {picked ? (
                <>
                  <Text className="text-text-primary text-lg font-bold mt-1" numberOfLines={1}>
                    {picked.name}
                  </Text>
                  {picked.muscle_group && (
                    <Text className="text-accent text-xs uppercase tracking-wider mt-0.5">
                      {picked.muscle_group}
                    </Text>
                  )}
                </>
              ) : (
                <Text className="text-text-muted text-base mt-1">
                  Toca para elegir del catálogo
                </Text>
              )}
            </View>
            <ChevronRight color="#8A94A6" size={20} />
          </Card>
        </Pressable>

        <View className="flex-row gap-3">
          <View className="flex-1">
            <Input label="Series" value={sets} onChangeText={setSets} keyboardType="number-pad" />
          </View>
          <View className="flex-1">
            <Input label="Reps" value={reps} onChangeText={setReps} placeholder="10-12" />
          </View>
          <View className="flex-1">
            <Input label="Desc. (s)" value={rest} onChangeText={setRest} keyboardType="number-pad" />
          </View>
        </View>
        <Input
          label="Peso sugerido"
          value={weightHint}
          onChangeText={setWeightHint}
          placeholder="60% RM o 20 kg"
        />
        <Input label="Notas" value={notes} onChangeText={setNotes} multiline />

        <Pressable onPress={pickVideo} className="active:opacity-80">
          <Card className="flex-row items-center gap-3">
            <View className="w-12 h-12 rounded-xl bg-accent/10 items-center justify-center">
              <Video color="#00E676" size={22} />
            </View>
            <View className="flex-1">
              <Text className="text-text-primary font-bold">
                {videoUri ? "Video seleccionado" : "Subir video personalizado"}
              </Text>
              <Text className="text-text-muted text-xs mt-0.5" numberOfLines={1}>
                {videoUri ?? "Opcional — usa el video genérico del catálogo si lo dejas vacío"}
              </Text>
            </View>
          </Card>
        </Pressable>

        <View className="h-2" />
        {saving ? (
          <ActivityIndicator color="#00E676" />
        ) : (
          <Button label="Asignar al día" onPress={onSave} disabled={!picked} />
        )}
      </ScrollView>

      <ExercisePicker
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={(ex) => {
          setPicked(ex);
          setPickerOpen(false);
        }}
      />
    </SafeAreaView>
  );
}
