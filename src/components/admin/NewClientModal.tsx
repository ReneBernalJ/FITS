import { useState } from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { X, UserPlus } from "lucide-react-native";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useCreateClient } from "@/hooks/useClients";

type Props = {
  visible: boolean;
  onClose: () => void;
  onCreated?: (userId: string) => void;
};

export function NewClientModal({ visible, onClose, onCreated }: Props) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const createClient = useCreateClient();

  const reset = () => {
    setFullName("");
    setEmail("");
    setPassword("");
    setPhone("");
  };

  const close = () => {
    reset();
    onClose();
  };

  const onSubmit = async () => {
    if (!fullName.trim() || !email.trim() || !password) {
      Alert.alert("Faltan datos", "Nombre, email y contraseña son obligatorios.");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Contraseña", "Debe tener al menos 6 caracteres.");
      return;
    }
    try {
      const res = await createClient.mutateAsync({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: phone.trim() || undefined,
      });
      onCreated?.(res.user_id);
      reset();
      onClose();
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo crear el cliente");
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={close}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1 justify-end bg-black/60"
      >
        <View className="bg-bg rounded-t-3xl border-t border-border p-6 max-h-[90%]">
          <View className="flex-row items-center justify-between mb-5">
            <View className="flex-row items-center gap-3">
              <View className="w-10 h-10 rounded-xl bg-accent/15 items-center justify-center">
                <UserPlus color="#00E676" size={20} />
              </View>
              <Text className="text-text-primary text-xl font-bold">
                Nuevo cliente
              </Text>
            </View>
            <Pressable
              onPress={close}
              className="w-10 h-10 rounded-full bg-surface items-center justify-center"
            >
              <X color="#F5F7FA" size={18} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View className="gap-4">
              <Input
                label="Nombre completo"
                value={fullName}
                onChangeText={setFullName}
                placeholder="Juan Pérez"
                autoCapitalize="words"
              />
              <Input
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="juan@correo.com"
                autoCapitalize="none"
                keyboardType="email-address"
              />
              <Input
                label="Contraseña"
                value={password}
                onChangeText={setPassword}
                placeholder="mínimo 6 caracteres"
                secureTextEntry
              />
              <Input
                label="Teléfono (opcional)"
                value={phone}
                onChangeText={setPhone}
                placeholder="+52 555 0000"
                keyboardType="phone-pad"
              />
              <Text className="text-text-muted text-xs leading-5">
                El cliente podrá iniciar sesión con este email y contraseña. Tu sesión
                como administrador se mantendrá activa.
              </Text>
              <View className="h-2" />
              <Button
                label="Crear cliente"
                onPress={onSubmit}
                loading={createClient.isPending}
              />
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
