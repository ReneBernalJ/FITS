import { Pressable, ScrollView, Text, View } from "react-native";
import { WEEKDAYS } from "@/types/db";

type Props = {
  selected: number;
  today: number;
  onSelect: (weekday: number) => void;
};

export function WeekdayCarousel({ selected, today, onSelect }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}
    >
      {WEEKDAYS.map((d) => {
        const isSelected = d.id === selected;
        const isToday = d.id === today;
        return (
          <Pressable
            key={d.id}
            onPress={() => onSelect(d.id)}
            className={`w-16 py-4 rounded-2xl items-center border ${
              isSelected
                ? "bg-accent border-accent"
                : "bg-surface border-border"
            }`}
          >
            <Text
              className={`text-xs uppercase tracking-widest ${
                isSelected ? "text-bg" : "text-text-muted"
              }`}
            >
              {d.short}
            </Text>
            <Text
              className={`text-2xl font-bold mt-1 ${
                isSelected ? "text-bg" : "text-text-primary"
              }`}
            >
              {d.id}
            </Text>
            {isToday && !isSelected && (
              <View className="w-1.5 h-1.5 rounded-full bg-accent mt-1" />
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
