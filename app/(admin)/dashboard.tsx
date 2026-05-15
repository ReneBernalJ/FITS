import { useState } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { UserPlus } from "lucide-react-native";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { useClients } from "@/hooks/useClients";
import { useActiveClientsTodayCount } from "@/hooks/useLogs";
import { NewClientModal } from "@/components/admin/NewClientModal";

export default function AdminDashboard() {
  const { profile, signOut } = useAuth();
  const { data: clients } = useClients();
  const { data: activeToday, isLoading: loadingActive } = useActiveClientsTodayCount();
  const router = useRouter();
  const [showNew, setShowNew] = useState(false);

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }}>
        <View>
          <Text className="text-text-muted text-sm">Hola coach,</Text>
          <Text className="text-text-primary text-3xl font-bold">
            {profile?.full_name}
          </Text>
        </View>

        <View className="flex-row gap-3">
          <Card className="flex-1">
            <Text className="text-text-muted text-xs uppercase">Clientes</Text>
            <Text className="text-accent text-4xl font-bold mt-1">
              {clients?.length ?? 0}
            </Text>
          </Card>
          <Card className="flex-1">
            <Text className="text-text-muted text-xs uppercase">Activos hoy</Text>
            <Text className="text-text-primary text-4xl font-bold mt-1">
              {loadingActive ? "…" : (activeToday ?? 0)}
            </Text>
            {!loadingActive && (clients?.length ?? 0) > 0 && (
              <Text className="text-text-muted text-[10px] mt-1">
                de {clients?.length} con plan
              </Text>
            )}
          </Card>
        </View>

        <Pressable onPress={() => setShowNew(true)} className="active:opacity-80">
          <Card className="flex-row items-center gap-4">
            <View className="w-12 h-12 rounded-xl bg-accent items-center justify-center">
              <UserPlus color="#0B0F14" size={24} />
            </View>
            <View className="flex-1">
              <Text className="text-text-primary font-bold text-base">
                Nuevo cliente
              </Text>
              <Text className="text-text-muted text-xs mt-0.5">
                Crea cuenta, perfil y deja todo listo para asignar rutina
              </Text>
            </View>
          </Card>
        </Pressable>

        <Card>
          <Text className="text-text-muted text-xs uppercase mb-2">Resumen</Text>
          <Text className="text-text-primary leading-6">
            Gestiona rutinas, dietas y videos desde las pestañas inferiores.
          </Text>
        </Card>

        <Button label="Cerrar sesión" variant="secondary" onPress={() => signOut()} />
      </ScrollView>

      <NewClientModal
        visible={showNew}
        onClose={() => setShowNew(false)}
        onCreated={(id) => router.push(`/(admin)/clients/${id}`)}
      />
    </SafeAreaView>
  );
}
