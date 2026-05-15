import { useState, useMemo } from "react";
import { View, Text, FlatList, Pressable, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { Input } from "@/components/ui/Input";
import { useClients } from "@/hooks/useClients";

export default function ClientsList() {
  const router = useRouter();
  const { data, isLoading } = useClients();
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    if (!data) return [];
    const term = q.trim().toLowerCase();
    if (!term) return data;
    return data.filter((c) => c.full_name.toLowerCase().includes(term));
  }, [data, q]);

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="px-6 pt-4 pb-3 gap-3">
        <Text className="text-text-primary text-3xl font-bold">Clientes</Text>
        <Input placeholder="Buscar..." value={q} onChangeText={setQ} />
      </View>

      {isLoading ? (
        <ActivityIndicator color="#00E676" className="mt-6" />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(c) => c.id}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 32, gap: 10 }}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/(admin)/clients/${item.id}`)}
              className="bg-surface border border-border rounded-2xl px-4 py-4 flex-row items-center active:opacity-80"
            >
              <View className="w-12 h-12 rounded-full bg-accent items-center justify-center">
                <Text className="text-bg font-bold text-lg">
                  {item.full_name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View className="flex-1 ml-3">
                <Text className="text-text-primary font-semibold text-base">
                  {item.full_name}
                </Text>
                {item.phone && (
                  <Text className="text-text-muted text-xs mt-0.5">{item.phone}</Text>
                )}
              </View>
              <ChevronRight color="#8A94A6" size={20} />
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}
