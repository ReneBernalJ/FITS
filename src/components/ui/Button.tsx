import { Pressable, Text, ActivityIndicator } from "react-native";
import type { PressableProps } from "react-native";

type Props = PressableProps & {
  label: string;
  variant?: "primary" | "secondary" | "ghost";
  loading?: boolean;
};

export function Button({ label, variant = "primary", loading, disabled, ...rest }: Props) {
  const base = "rounded-2xl px-5 py-4 items-center justify-center active:opacity-80";
  const styles =
    variant === "primary"
      ? "bg-accent"
      : variant === "secondary"
        ? "bg-surface-2 border border-border"
        : "bg-transparent";
  const textStyles =
    variant === "primary"
      ? "text-bg font-bold"
      : "text-text-primary font-semibold";

  return (
    <Pressable
      className={`${base} ${styles} ${disabled || loading ? "opacity-50" : ""}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={variant === "primary" ? "#0B0F14" : "#F5F7FA"} />
      ) : (
        <Text className={textStyles}>{label}</Text>
      )}
    </Pressable>
  );
}
