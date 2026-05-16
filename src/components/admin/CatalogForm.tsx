import { useState } from "react";
import { View, Text, TextInput, ActivityIndicator, Alert } from "react-native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { Exercise } from "@/types/db";

export type CatalogFormValues = {
  name: string;
  muscleGroup: string;
  description: string;
  videoUrl: string;
};

type Props = {
  initial?: Exercise | null;
  saving?: boolean;
  onSave: (values: CatalogFormValues) => void | Promise<void>;
  onDelete?: () => void;
  deleting?: boolean;
};

export function CatalogForm({ initial, saving, onSave, onDelete, deleting }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [muscleGroup, setMuscleGroup] = useState(initial?.muscle_group ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [videoUrl, setVideoUrl] = useState(initial?.video_url ?? "");

  const submit = () => {
    if (!name.trim()) {
      Alert.alert("Falta el nombre", "El nombre del ejercicio es obligatorio.");
      return;
    }
    onSave({
      name: name.trim(),
      muscleGroup: muscleGroup.trim(),
      description: description.trim(),
      videoUrl: videoUrl.trim(),
    });
  };

  return (
    <View className="gap-4">
      <Input
        label="Nombre"
        value={name}
        onChangeText={setName}
        placeholder="Press inclinado con mancuernas"
      />
      <Input
        label="Grupo muscular"
        value={muscleGroup}
        onChangeText={setMuscleGroup}
        placeholder="Pecho"
      />
      <View>
        <Text className="text-text-muted text-sm font-medium mb-2">
          Descripción / técnica
        </Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Indicaciones generales de ejecución..."
          placeholderTextColor="#8A94A6"
          multiline
          className="bg-surface border border-border rounded-2xl px-4 py-4 text-text-primary min-h-[100px]"
        />
      </View>
      <Input
        label="Video genérico (URL)"
        value={videoUrl}
        onChangeText={setVideoUrl}
        placeholder="https://..."
        autoCapitalize="none"
        keyboardType="url"
      />
      <Text className="text-text-muted text-xs leading-4">
        Este video se mostrará a cualquier cliente que tenga este ejercicio sin un
        video personalizado asignado.
      </Text>

      <View className="h-2" />
      {saving ? (
        <ActivityIndicator color="#00E676" />
      ) : (
        <Button label={initial ? "Guardar cambios" : "Crear ejercicio"} onPress={submit} />
      )}

      {onDelete && (
        <Button
          label="Eliminar del catálogo"
          variant="secondary"
          loading={deleting}
          onPress={() =>
            Alert.alert(
              "Eliminar ejercicio",
              "Si hay rutinas que lo usan, fallarán al borrarlo. ¿Continuar?",
              [
                { text: "Cancelar", style: "cancel" },
                {
                  text: "Eliminar",
                  style: "destructive",
                  onPress: onDelete,
                },
              ],
            )
          }
        />
      )}
    </View>
  );
}
