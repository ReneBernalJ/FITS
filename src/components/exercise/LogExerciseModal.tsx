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
} from "react-native";
import { X, CheckCircle2 } from "lucide-react-native";
import { Button } from "@/components/ui/Button";

type Props = {
  visible: boolean;
  onClose: () => void;
  plannedSets: number;
  plannedReps: string;
  plannedWeightHint: string | null;
  onSave: (vals: {
    setsDone: number;
    repsDone: string;
    weightUsed: number | null;
  }) => void;
  saving?: boolean;
};

// Intenta sacar un número del weight_hint ("20 kg", "65" → 65; "60% RM" → null)
function parseWeight(hint: string | null): string {
  if (!hint) return "";
  const match = hint.match(/(\d+(?:\.\d+)?)/);
  return match ? match[1] : "";
}

export function LogExerciseModal({
  visible,
  onClose,
  plannedSets,
  plannedReps,
  plannedWeightHint,
  onSave,
  saving,
}: Props) {
  const [sets, setSets] = useState(String(plannedSets));
  const [reps, setReps] = useState(plannedReps);
  const [weight, setWeight] = useState(parseWeight(plannedWeightHint));

  // Cada vez que se abre, re-sincroniza con los valores planeados.
  useEffect(() => {
    if (visible) {
      setSets(String(plannedSets));
      setReps(plannedReps);
      setWeight(parseWeight(plannedWeightHint));
    }
  }, [visible, plannedSets, plannedReps, plannedWeightHint]);

  const onConfirm = () => {
    const setsDone = parseInt(sets, 10);
    const weightNum = weight.trim() ? parseFloat(weight.replace(",", ".")) : null;
    onSave({
      setsDone: Number.isFinite(setsDone) ? setsDone : plannedSets,
      repsDone: reps.trim() || plannedReps,
      weightUsed: weightNum != null && Number.isFinite(weightNum) ? weightNum : null,
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1 justify-end bg-black/60"
      >
        <View className="bg-bg rounded-t-3xl border-t border-border p-6 max-h-[90%]">
          <View className="flex-row items-center justify-between mb-5">
            <View className="flex-row items-center gap-3">
              <View className="w-10 h-10 rounded-xl bg-accent/15 items-center justify-center">
                <CheckCircle2 color="#00E676" size={22} />
              </View>
              <Text className="text-text-primary text-xl font-bold">
                Registrar serie
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              className="w-10 h-10 rounded-full bg-surface items-center justify-center"
            >
              <X color="#F5F7FA" size={18} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text className="text-text-muted text-sm mb-4 leading-5">
              Confirma o ajusta lo que realmente hiciste. Esto alimenta tu historial
              de progreso.
            </Text>

            <View className="flex-row gap-3">
              <NumField
                label="Series"
                value={sets}
                onChangeText={setSets}
                hint={`Plan: ${plannedSets}`}
              />
              <Field
                label="Reps"
                value={reps}
                onChangeText={setReps}
                hint={`Plan: ${plannedReps}`}
                placeholder="10-12"
              />
            </View>

            <View className="mt-3">
              <NumField
                label="Peso (kg)"
                value={weight}
                onChangeText={setWeight}
                hint={
                  plannedWeightHint
                    ? `Sugerido: ${plannedWeightHint}`
                    : "Opcional — registra el peso usado"
                }
                allowDecimal
              />
            </View>

            <View className="h-5" />
            <Button label="Guardar registro" onPress={onConfirm} loading={saving} />
            <View className="h-2" />
            <Button label="Cancelar" variant="secondary" onPress={onClose} />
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
  hint,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <View className="flex-1">
      <Text className="text-text-muted text-xs mb-1.5">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#8A94A6"
        className="bg-surface border border-border rounded-2xl px-4 py-3 text-text-primary text-lg font-semibold"
      />
      {hint && <Text className="text-text-muted text-[11px] mt-1">{hint}</Text>}
    </View>
  );
}

function NumField({
  label,
  value,
  onChangeText,
  hint,
  allowDecimal = false,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  hint?: string;
  allowDecimal?: boolean;
}) {
  return (
    <Field
      label={label}
      value={value}
      onChangeText={(v) => {
        const cleaned = allowDecimal
          ? v.replace(/[^0-9.,]/g, "")
          : v.replace(/[^0-9]/g, "");
        onChangeText(cleaned);
      }}
      hint={hint}
    />
  );
}
