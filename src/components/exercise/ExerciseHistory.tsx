import { useMemo } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { Card } from "@/components/ui/Card";
import { useExerciseHistory } from "@/hooks/useLogs";
import type { WorkoutLog } from "@/services/supabase/logs";

type Props = {
  clientId: string | undefined;
  routineExerciseId: string | undefined;
};

const SHORT_DATE = new Intl.DateTimeFormat("es-MX", {
  day: "2-digit",
  month: "short",
});
const LONG_DATE = new Intl.DateTimeFormat("es-MX", {
  weekday: "short",
  day: "2-digit",
  month: "short",
});

export function ExerciseHistory({ clientId, routineExerciseId }: Props) {
  const { data, isLoading } = useExerciseHistory(clientId, routineExerciseId);

  const { chartLogs, stats } = useMemo(() => {
    const logs = data ?? [];
    // Para la gráfica usamos los últimos 10 cronológicamente (ascendentes).
    const last = logs.slice(0, 10).slice().reverse();
    const weights = logs
      .map((l) => l.weight_used)
      .filter((w): w is number => w != null);
    return {
      chartLogs: last,
      stats: {
        sessions: logs.length,
        maxWeight: weights.length ? Math.max(...weights) : null,
        avgWeight:
          weights.length
            ? Math.round((weights.reduce((a, b) => a + b, 0) / weights.length) * 10) / 10
            : null,
      },
    };
  }, [data]);

  if (isLoading) {
    return (
      <Card>
        <ActivityIndicator color="#00E676" />
      </Card>
    );
  }

  if (!data?.length) {
    return (
      <Card>
        <Text className="text-text-muted text-xs uppercase tracking-widest font-bold mb-2">
          Historial
        </Text>
        <Text className="text-text-muted">
          Aún no hay registros. Marca este ejercicio como hecho para empezar a llevar
          el seguimiento.
        </Text>
      </Card>
    );
  }

  return (
    <View className="gap-3">
      <Card>
        <Text className="text-text-muted text-xs uppercase tracking-widest font-bold mb-3">
          Resumen
        </Text>
        <View className="flex-row gap-3">
          <Stat label="Sesiones" value={stats.sessions} />
          <Stat
            label="Peso máx."
            value={stats.maxWeight != null ? `${stats.maxWeight}` : "—"}
          />
          <Stat
            label="Promedio"
            value={stats.avgWeight != null ? `${stats.avgWeight}` : "—"}
          />
        </View>
      </Card>

      {stats.maxWeight != null && (
        <Card>
          <Text className="text-text-muted text-xs uppercase tracking-widest font-bold mb-3">
            Evolución de peso (últimas {chartLogs.length})
          </Text>
          <WeightChart logs={chartLogs} maxWeight={stats.maxWeight} />
        </Card>
      )}

      <Card>
        <Text className="text-text-muted text-xs uppercase tracking-widest font-bold mb-3">
          Historial completo
        </Text>
        <View className="gap-2">
          {data.map((l) => (
            <View
              key={l.id}
              className="flex-row items-center bg-bg border border-border rounded-xl px-3 py-2.5"
            >
              <View className="flex-1">
                <Text className="text-text-primary text-sm font-semibold">
                  {LONG_DATE.format(new Date(l.performed_at))}
                </Text>
                <Text className="text-text-muted text-xs mt-0.5">
                  {l.sets_done ?? "?"} × {l.reps_done ?? "?"}
                </Text>
              </View>
              {l.weight_used != null && (
                <View className="bg-accent/10 border border-accent px-2.5 py-1 rounded-md">
                  <Text className="text-accent font-bold text-sm">
                    {l.weight_used} kg
                  </Text>
                </View>
              )}
            </View>
          ))}
        </View>
      </Card>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <View className="flex-1">
      <Text className="text-text-muted text-[10px] uppercase">{label}</Text>
      <Text className="text-text-primary text-2xl font-bold mt-1">{value}</Text>
    </View>
  );
}

function WeightChart({ logs, maxWeight }: { logs: WorkoutLog[]; maxWeight: number }) {
  return (
    <View className="flex-row items-end h-32 gap-1.5">
      {logs.map((l) => {
        const ratio = l.weight_used != null ? l.weight_used / maxWeight : 0;
        const heightPct = Math.max(ratio * 100, 6);
        const isPeak = l.weight_used === maxWeight;
        return (
          <View key={l.id} className="flex-1 items-center justify-end h-full">
            {l.weight_used != null && (
              <Text className="text-text-muted text-[10px] mb-1">
                {l.weight_used}
              </Text>
            )}
            <View
              style={{ height: `${heightPct}%` }}
              className={`w-full rounded-t-md ${
                isPeak ? "bg-accent" : "bg-accent/40"
              }`}
            />
            <Text className="text-text-muted text-[10px] mt-1">
              {SHORT_DATE.format(new Date(l.performed_at))}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
