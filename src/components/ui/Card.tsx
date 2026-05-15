import { View } from "react-native";
import type { ViewProps } from "react-native";

export function Card({ className, ...rest }: ViewProps & { className?: string }) {
  return (
    <View
      className={`bg-surface border border-border rounded-2xl p-4 ${className ?? ""}`}
      {...rest}
    />
  );
}
