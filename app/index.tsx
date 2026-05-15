import { View, ActivityIndicator } from "react-native";

// El redireccionamiento real se hace en app/_layout.tsx (AuthGate).
export default function Index() {
  return (
    <View className="flex-1 bg-bg items-center justify-center">
      <ActivityIndicator color="#00E676" />
    </View>
  );
}
