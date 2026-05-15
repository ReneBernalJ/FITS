import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/hooks/useAuth";

export default function ProfileScreen() {
  const { profile, signOut } = useAuth();
  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="px-6 pt-4 gap-6">
        <View>
          <Text className="text-text-muted uppercase tracking-widest text-xs">
            Mi perfil
          </Text>
          <Text className="text-text-primary text-3xl font-bold mt-1">
            {profile?.full_name}
          </Text>
        </View>
        <Card>
          <Text className="text-text-muted text-xs uppercase">Rol</Text>
          <Text className="text-text-primary text-lg font-semibold mt-1 capitalize">
            {profile?.role}
          </Text>
        </Card>
        <Button label="Cerrar sesión" variant="secondary" onPress={() => signOut()} />
      </View>
    </SafeAreaView>
  );
}
