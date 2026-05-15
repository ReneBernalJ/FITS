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
import { ChevronLeft, Video } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { supabase } from "@/services/supabase/client";
import { uploadExerciseVideo } from "@/services/supabase/storage";
import { upsertRoutineExercise } from "@/services/supabase/routines";

export default function NewExerciseAssignment() {
  const router = useRouter();
  const { routineDayId, clientId } = useLocalSearchParams<{
    routineDayId?: string;
    clientId?: string;
  }>();

  const [name, setName] = useState("");
  const [muscleGroup, setMuscleGroup] = useState("");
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
    if (!name || !routineDayId || !clientId) {
      Alert.alert("Faltan datos", "Nombre del ejercicio es obligatorio.");
      return;
    }
    setSaving(true);
    try {
      // 1. Crear/buscar el ejercicio en el catálogo.
      const { data: exercise, error: exErr } = await supabase
        .from("exercises")
        .insert({ name, muscle_group: muscleGroup || null })
        .select()
        .single();
      if (exErr) throw exErr;

      // 2. Subir video personalizado si hay.
      let customPath: string | null = null;
      if (videoUri) {
        customPath = await uploadExerciseVideo({
          clientId,
          exerciseId: exercise.id,
          fileUri: videoUri,
        });
      }

      // 3. Asignar al día. Calcula el siguiente order_index para que aparezca al final.
      const { count } = await supabase
        .from("routine_exercises")
        .select("*", { count: "exact", head: true })
        .eq("routine_day_id", routineDayId);
      await upsertRoutineExercise({
        routine_day_id: routineDayId,
        exercise_id: exercise.id,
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
        <Text className="text-text-primary text-lg font-bold ml-2">Nuevo ejercicio</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 24, gap: 14 }}>
        <Input label="Nombre" value={name} onChangeText={setName} placeholder="Press inclinado con mancuernas" />
        <Input label="Grupo muscular" value={muscleGroup} onChangeText={setMuscleGroup} placeholder="Pecho" />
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
        <Input label="Peso sugerido" value={weightHint} onChangeText={setWeightHint} placeholder="60% RM" />
        <Input label="Notas" value={notes} onChangeText={setNotes} multiline />

        <Pressable
          onPress={pickVideo}
          className="active:opacity-80"
        >
          <Card className="flex-row items-center gap-3">
            <View className="w-12 h-12 rounded-xl bg-accent/10 items-center justify-center">
              <Video color="#00E676" size={22} />
            </View>
            <View className="flex-1">
              <Text className="text-text-primary font-bold">
                {videoUri ? "Video seleccionado" : "Subir video del ejercicio"}
              </Text>
              <Text className="text-text-muted text-xs mt-0.5" numberOfLines={1}>
                {videoUri ?? "Toca para elegir un archivo de tu galería"}
              </Text>
            </View>
          </Card>
        </Pressable>

        <View className="h-2" />
        {saving ? (
          <ActivityIndicator color="#00E676" />
        ) : (
          <Button label="Guardar" onPress={onSave} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
