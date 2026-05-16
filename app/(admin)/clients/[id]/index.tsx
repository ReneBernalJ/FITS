import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft, Dumbbell, Salad, LineChart } from "lucide-react-native";
import { useClient } from "@/hooks/useClients";
import { Card } from "@/components/ui/Card";

export default function ClientDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: client } = useClient(id);

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="px-4 py-2 flex-row items-center">
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-surface items-center justify-center"
        >
          <ChevronLeft color="#F5F7FA" size={22} />
        </Pressable>
      </View>

      <View className="px-6 pt-2 gap-6">
        <View className="items-center">
          <View className="w-20 h-20 rounded-full bg-accent items-center justify-center mb-3">
            <Text className="text-bg text-2xl font-bold">
              {client?.full_name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text className="text-text-primary text-2xl font-bold">
            {client?.full_name}
          </Text>
          {client?.phone && (
            <Text className="text-text-muted text-sm mt-1">{client.phone}</Text>
          )}
        </View>

        <Pressable
          onPress={() => router.push(`/(admin)/clients/${id}/routine`)}
          className="active:opacity-80"
        >
          <Card className="flex-row items-center gap-4">
            <View className="w-12 h-12 rounded-xl bg-accent/10 items-center justify-center">
              <Dumbbell color="#00E676" size={24} />
            </View>
            <View className="flex-1">
              <Text className="text-text-primary font-bold text-base">Rutina</Text>
              <Text className="text-text-muted text-xs">
                Editar días, ejercicios, series y reps
              </Text>
            </View>
          </Card>
        </Pressable>

        <Pressable
          onPress={() => router.push(`/(admin)/clients/${id}/diet`)}
          className="active:opacity-80"
        >
          <Card className="flex-row items-center gap-4">
            <View className="w-12 h-12 rounded-xl bg-accent-alt/10 items-center justify-center">
              <Salad color="#FF3D71" size={24} />
            </View>
            <View className="flex-1">
              <Text className="text-text-primary font-bold text-base">Dieta</Text>
              <Text className="text-text-muted text-xs">
                Editar plan de alimentación y macros
              </Text>
            </View>
          </Card>
        </Pressable>

        <Pressable
          onPress={() => router.push(`/(admin)/clients/${id}/progress`)}
          className="active:opacity-80"
        >
          <Card className="flex-row items-center gap-4">
            <View className="w-12 h-12 rounded-xl bg-accent/10 items-center justify-center">
              <LineChart color="#00E676" size={24} />
            </View>
            <View className="flex-1">
              <Text className="text-text-primary font-bold text-base">Progreso</Text>
              <Text className="text-text-muted text-xs">
                Streak, PRs y evolución de cada ejercicio
              </Text>
            </View>
          </Card>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
