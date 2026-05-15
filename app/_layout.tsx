import "../global.css";
import { useEffect } from "react";
import { Slot, useRouter, useSegments } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { View, ActivityIndicator } from "react-native";
import { useAuth, useAuthBootstrap } from "@/hooks/useAuth";

const queryClient = new QueryClient();

function AuthGate() {
  const { session, profile, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    const inAuth = segments[0] === "(auth)";

    if (!session && !inAuth) {
      router.replace("/(auth)/login");
      return;
    }
    if (session && profile) {
      const inAdmin = segments[0] === "(admin)";
      const inClient = segments[0] === "(client)";
      if (profile.role === "admin" && !inAdmin) {
        router.replace("/(admin)/dashboard");
      } else if (profile.role === "client" && !inClient) {
        router.replace("/(client)/routine");
      }
    }
  }, [loading, session, profile, segments, router]);

  if (loading) {
    return (
      <View className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator color="#00E676" />
      </View>
    );
  }
  return <Slot />;
}

export default function RootLayout() {
  useAuthBootstrap();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="light" />
          <AuthGate />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
