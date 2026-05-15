import { View, Text, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { useClients } from "@/hooks/useClients";

export default function AdminDashboard() {
  const { profile, signOut } = useAuth();
  const { data: clients } = useClients();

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
            <Text className="text-text-primary text-4xl font-bold mt-1">—</Text>
          </Card>
        </View>

        <Card>
          <Text className="text-text-muted text-xs uppercase mb-2">Resumen</Text>
          <Text className="text-text-primary leading-6">
            Gestiona rutinas, dietas y videos desde las pestañas inferiores.
          </Text>
        </Card>

        <Button label="Cerrar sesión" variant="secondary" onPress={() => signOut()} />
      </ScrollView>
    </SafeAreaView>
  );
}
