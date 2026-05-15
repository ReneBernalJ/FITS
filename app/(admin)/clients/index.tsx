import { useState, useMemo } from "react";
import { View, Text, FlatList, Pressable, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ChevronRight, Plus } from "lucide-react-native";
import { Input } from "@/components/ui/Input";
import { useClients } from "@/hooks/useClients";
import { NewClientModal } from "@/components/admin/NewClientModal";

export default function ClientsList() {
  const router = useRouter();
  const { data, isLoading } = useClients();
  const [q, setQ] = useState("");
  const [showNew, setShowNew] = useState(false);

  const filtered = useMemo(() => {
    if (!data) return [];
    const term = q.trim().toLowerCase();
    if (!term) return data;
    return data.filter((c) => c.full_name.toLowerCase().includes(term));
  }, [data, q]);

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="px-6 pt-4 pb-3 gap-3">
        <View className="flex-row items-center justify-between">
          <Text className="text-text-primary text-3xl font-bold">Clientes</Text>
          <Pressable
            onPress={() => setShowNew(true)}
            className="w-11 h-11 rounded-full bg-accent items-center justify-center active:opacity-80"
          >
            <Plus color="#0B0F14" size={24} />
          </Pressable>
        </View>
        <Input placeholder="Buscar..." value={q} onChangeText={setQ} />
      </View>

      {isLoading ? (
        <ActivityIndicator color="#00E676" className="mt-6" />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(c) => c.id}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 32, gap: 10 }}
          ListEmptyComponent={
            <View className="items-center mt-12 px-6">
              <Text className="text-text-muted text-center">
                Aún no tienes clientes. Toca + para crear el primero.
              </Text>
            </View>
          }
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

      <NewClientModal
        visible={showNew}
        onClose={() => setShowNew(false)}
        onCreated={(id) => router.push(`/(admin)/clients/${id}`)}
      />
    </SafeAreaView>
  );
}
