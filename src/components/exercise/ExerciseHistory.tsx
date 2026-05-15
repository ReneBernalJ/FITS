import { useMemo } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { Card } from "@/components/ui/Card";
import { useExerciseHistory } from "@/hooks/useLogs";
import type { WorkoutLog } from "@/services/supabase/logs";

type Props = {
  clientId: string | undefined;
  routineExerciseId: string | undefined;
};

const LONG_DATE = new Intl.DateTimeFormat("es-MX", {
  weekday: "short",
  day: "2-digit",
  month: "short",
});
const DAY = new Intl.DateTimeFormat("es-MX", { day: "2-digit" });

const TIMELINE_DAYS = 14;

function localDateKey(iso: string | Date) {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

type Cell = { date: Date; log: WorkoutLog | null };

function buildTimeline(logs: WorkoutLog[], days: number): Cell[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const byKey = new Map<string, WorkoutLog>();
  for (const l of logs) byKey.set(localDateKey(l.performed_at), l);

  const cells: Cell[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    cells.push({ date: d, log: byKey.get(localDateKey(d)) ?? null });
  }
  return cells;
}

export function ExerciseHistory({ clientId, routineExerciseId }: Props) {
  const { data, isLoading } = useExerciseHistory(clientId, routineExerciseId);

  const { timeline, stats } = useMemo(() => {
    const logs = data ?? [];
    const weights = logs
      .map((l) => l.weight_used)
      .filter((w): w is number => w != null);
    const cells = buildTimeline(logs, TIMELINE_DAYS);
    return {
      timeline: cells,
      stats: {
        sessions: logs.length,
        withWeight: weights.length,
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

  const maxForChart = stats.maxWeight ?? 1;
  const trainedDays = timeline.filter((c) => c.log).length;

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

      <Card>
        <View className="flex-row items-baseline justify-between mb-3">
          <Text className="text-text-muted text-xs uppercase tracking-widest font-bold">
            Últimos {TIMELINE_DAYS} días
          </Text>
          <Text className="text-text-muted text-xs">
            {trainedDays} / {TIMELINE_DAYS} entrenados
          </Text>
        </View>

        <View className="flex-row items-end h-32 gap-1">
          {timeline.map((c) => {
            const isToday = localDateKey(c.date) === localDateKey(new Date());
            const dateLabel = DAY.format(c.date);
            if (!c.log) {
              // No entrenó ese día.
              return (
                <Cell
                  key={c.date.toISOString()}
                  dateLabel={dateLabel}
                  isToday={isToday}
                  variant="skipped"
                />
              );
            }
            if (c.log.weight_used == null) {
              // Entrenó sin registrar peso.
              return (
                <Cell
                  key={c.date.toISOString()}
                  dateLabel={dateLabel}
                  isToday={isToday}
                  variant="noWeight"
                />
              );
            }
            const ratio = c.log.weight_used / maxForChart;
            return (
              <Cell
                key={c.date.toISOString()}
                dateLabel={dateLabel}
                isToday={isToday}
                variant="weight"
                value={c.log.weight_used}
                heightPct={Math.max(ratio * 100, 12)}
                isPeak={c.log.weight_used === stats.maxWeight}
              />
            );
          })}
        </View>

        <View className="flex-row flex-wrap gap-3 mt-4">
          <Legend swatch="weight" label="Con peso" />
          <Legend swatch="noWeight" label="Sin peso" />
          <Legend swatch="skipped" label="No entrenó" />
        </View>
      </Card>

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
              {l.weight_used != null ? (
                <View className="bg-accent/10 border border-accent px-2.5 py-1 rounded-md">
                  <Text className="text-accent font-bold text-sm">
                    {l.weight_used} kg
                  </Text>
                </View>
              ) : (
                <View className="bg-surface border border-border px-2.5 py-1 rounded-md">
                  <Text className="text-text-muted text-xs font-semibold">
                    sin peso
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

type CellVariant = "weight" | "noWeight" | "skipped";

function Cell({
  dateLabel,
  isToday,
  variant,
  value,
  heightPct,
  isPeak,
}: {
  dateLabel: string;
  isToday: boolean;
  variant: CellVariant;
  value?: number;
  heightPct?: number;
  isPeak?: boolean;
}) {
  return (
    <View className="flex-1 items-center justify-end h-full">
      {variant === "weight" ? (
        <>
          <Text className="text-text-muted text-[9px] mb-1">{value}</Text>
          <View
            style={{ height: `${heightPct}%` }}
            className={`w-full rounded-t-md ${isPeak ? "bg-accent" : "bg-accent/40"}`}
          />
        </>
      ) : variant === "noWeight" ? (
        // Barra hueca con borde verde: entrenó pero sin peso registrado.
        <View
          style={{ height: "55%" }}
          className="w-full rounded-t-md border border-accent border-dashed"
        />
      ) : (
        // Pista vacía: no hubo entrenamiento ese día.
        <View
          style={{ height: "8%" }}
          className="w-full rounded-md bg-surface-2 border border-border"
        />
      )}
      <Text
        className={`text-[9px] mt-1 ${
          isToday ? "text-accent font-bold" : "text-text-muted"
        }`}
      >
        {dateLabel}
      </Text>
    </View>
  );
}

function Legend({ swatch, label }: { swatch: CellVariant; label: string }) {
  return (
    <View className="flex-row items-center gap-1.5">
      {swatch === "weight" ? (
        <View className="w-3 h-3 rounded-sm bg-accent" />
      ) : swatch === "noWeight" ? (
        <View className="w-3 h-3 rounded-sm border border-accent border-dashed" />
      ) : (
        <View className="w-3 h-3 rounded-sm bg-surface-2 border border-border" />
      )}
      <Text className="text-text-muted text-[11px]">{label}</Text>
    </View>
  );
}
