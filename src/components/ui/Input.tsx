import { TextInput, View, Text } from "react-native";
import type { TextInputProps } from "react-native";

type Props = TextInputProps & {
  label?: string;
  error?: string;
};

export function Input({ label, error, ...rest }: Props) {
  return (
    <View className="gap-2">
      {label && <Text className="text-text-muted text-sm font-medium">{label}</Text>}
      <TextInput
        placeholderTextColor="#8A94A6"
        className="bg-surface border border-border rounded-2xl px-4 py-4 text-text-primary"
        {...rest}
      />
      {error && <Text className="text-accent-alt text-xs">{error}</Text>}
    </View>
  );
}
