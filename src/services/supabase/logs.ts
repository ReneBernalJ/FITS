import { supabase } from "./client";

export type WorkoutLog = {
  id: string;
  client_id: string;
  routine_exercise_id: string;
  performed_at: string;
  sets_done: number | null;
  reps_done: string | null;
  weight_used: number | null;
};

function todayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 1);
  return { start: start.toISOString(), end: end.toISOString() };
}

export async function getTodayLog(
  clientId: string,
  routineExerciseId: string,
): Promise<WorkoutLog | null> {
  const { start, end } = todayRange();
  const { data, error } = await supabase
    .from("workout_logs")
    .select("*")
    .eq("client_id", clientId)
    .eq("routine_exercise_id", routineExerciseId)
    .gte("performed_at", start)
    .lt("performed_at", end)
    .order("performed_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return (data as WorkoutLog) ?? null;
}

export async function createWorkoutLog(input: {
  clientId: string;
  routineExerciseId: string;
  setsDone?: number | null;
  repsDone?: string | null;
  weightUsed?: number | null;
}): Promise<WorkoutLog> {
  const { data, error } = await supabase
    .from("workout_logs")
    .insert({
      client_id: input.clientId,
      routine_exercise_id: input.routineExerciseId,
      sets_done: input.setsDone ?? null,
      reps_done: input.repsDone ?? null,
      weight_used: input.weightUsed ?? null,
    })
    .select()
    .single();
  if (error) throw error;
  return data as WorkoutLog;
}

export async function deleteWorkoutLog(id: string) {
  const { error } = await supabase.from("workout_logs").delete().eq("id", id);
  if (error) throw error;
}

export async function getExerciseHistory(
  clientId: string,
  routineExerciseId: string,
  limit = 30,
): Promise<WorkoutLog[]> {
  const { data, error } = await supabase
    .from("workout_logs")
    .select("*")
    .eq("client_id", clientId)
    .eq("routine_exercise_id", routineExerciseId)
    .order("performed_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data as WorkoutLog[]) ?? [];
}

export async function getTodayLogsForClient(
  clientId: string,
): Promise<WorkoutLog[]> {
  const { start, end } = todayRange();
  const { data, error } = await supabase
    .from("workout_logs")
    .select("*")
    .eq("client_id", clientId)
    .gte("performed_at", start)
    .lt("performed_at", end);
  if (error) throw error;
  return (data as WorkoutLog[]) ?? [];
}

// Para el dashboard del admin: cuántos clientes distintos registraron al
// menos un workout_log entre las 00:00 y las 24:00 de hoy (hora local).
export async function getActiveClientsTodayCount(): Promise<number> {
  const { start, end } = todayRange();
  const { data, error } = await supabase
    .from("workout_logs")
    .select("client_id")
    .gte("performed_at", start)
    .lt("performed_at", end);
  if (error) throw error;
  return new Set((data ?? []).map((r: { client_id: string }) => r.client_id)).size;
}

export type ExerciseWithLogs = {
  routine_exercise_id: string;
  exercise_id: string;
  exercise_name: string;
  muscle_group: string | null;
  log_count: number;
  last_performed_at: string;
  max_weight: number | null;
};

/**
 * Lista todos los routine_exercises de un cliente que tienen al menos un
 * workout_log, ordenados por última sesión. Útil para el admin que quiere ver
 * el progreso global del cliente.
 */
export async function getClientLoggedExercises(
  clientId: string,
): Promise<ExerciseWithLogs[]> {
  const { data, error } = await supabase
    .from("workout_logs")
    .select(
      "routine_exercise_id, performed_at, weight_used, routine_exercise:routine_exercises(id, exercise_id, exercise:exercises(id, name, muscle_group))",
    )
    .eq("client_id", clientId)
    .order("performed_at", { ascending: false });
  if (error) throw error;

  type Row = {
    routine_exercise_id: string;
    performed_at: string;
    weight_used: number | null;
    routine_exercise: {
      id: string;
      exercise_id: string;
      exercise: { id: string; name: string; muscle_group: string | null } | null;
    } | null;
  };

  const map = new Map<string, ExerciseWithLogs>();
  for (const r of (data ?? []) as Row[]) {
    if (!r.routine_exercise?.exercise) continue;
    const key = r.routine_exercise_id;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, {
        routine_exercise_id: key,
        exercise_id: r.routine_exercise.exercise_id,
        exercise_name: r.routine_exercise.exercise.name,
        muscle_group: r.routine_exercise.exercise.muscle_group,
        log_count: 1,
        last_performed_at: r.performed_at,
        max_weight: r.weight_used,
      });
    } else {
      existing.log_count += 1;
      if (r.weight_used != null) {
        existing.max_weight =
          existing.max_weight == null
            ? r.weight_used
            : Math.max(existing.max_weight, r.weight_used);
      }
    }
  }
  return [...map.values()].sort((a, b) =>
    b.last_performed_at.localeCompare(a.last_performed_at),
  );
}

export type ClientStats = {
  totalSessions: number;
  streakDays: number;
  trainedThisWeek: number;
  recentPRs: { date: string; exerciseName: string; weight: number; prev: number }[];
};

function localDateKey(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

/**
 * Calcula estadísticas globales del cliente sobre TODOS sus workout_logs:
 * - streakDays: días consecutivos con al menos un log, terminando en hoy
 *   (o ayer si hoy aún no entrenó).
 * - trainedThisWeek: días distintos con logs en los últimos 7 días.
 * - recentPRs: hasta 5 récords personales recientes (peso > max previo del
 *   mismo routine_exercise).
 */
export async function getClientStats(clientId: string): Promise<ClientStats> {
  const { data, error } = await supabase
    .from("workout_logs")
    .select(
      "performed_at, weight_used, routine_exercise_id, routine_exercise:routine_exercises(exercise:exercises(name))",
    )
    .eq("client_id", clientId)
    .order("performed_at", { ascending: true });
  if (error) throw error;

  type Row = {
    performed_at: string;
    weight_used: number | null;
    routine_exercise_id: string;
    routine_exercise: { exercise: { name: string } | null } | null;
  };
  const rows = (data ?? []) as Row[];

  // Detección de PRs caminando de adelante hacia atrás.
  const maxByExercise = new Map<string, number>();
  const prs: ClientStats["recentPRs"] = [];
  for (const r of rows) {
    if (r.weight_used == null) continue;
    const prev = maxByExercise.get(r.routine_exercise_id);
    if (prev != null && r.weight_used > prev) {
      prs.push({
        date: r.performed_at,
        exerciseName: r.routine_exercise?.exercise?.name ?? "Ejercicio",
        weight: r.weight_used,
        prev,
      });
    }
    if (prev == null || r.weight_used > prev) {
      maxByExercise.set(r.routine_exercise_id, r.weight_used);
    }
  }
  const recentPRs = prs.slice(-5).reverse();

  // Días distintos con log (claves locales YYYY-MM-DD).
  const dayKeys = new Set<string>();
  for (const r of rows) dayKeys.add(localDateKey(r.performed_at));

  // Streak: empieza en hoy o ayer.
  let streakDays = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  if (!dayKeys.has(localDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (dayKeys.has(localDateKey(cursor))) {
    streakDays += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Últimos 7 días.
  let trainedThisWeek = 0;
  const weekCursor = new Date();
  weekCursor.setHours(0, 0, 0, 0);
  for (let i = 0; i < 7; i++) {
    if (dayKeys.has(localDateKey(weekCursor))) trainedThisWeek += 1;
    weekCursor.setDate(weekCursor.getDate() - 1);
  }

  return {
    totalSessions: rows.length,
    streakDays,
    trainedThisWeek,
    recentPRs,
  };
}

/**
 * Detecta si el log más reciente de hoy para un routine_exercise es un PR
 * (peso > max previo de ese mismo ejercicio asignado).
 */
export async function isLogPR(
  clientId: string,
  routineExerciseId: string,
): Promise<{ isPR: boolean; prev: number | null }> {
  const { data, error } = await supabase
    .from("workout_logs")
    .select("performed_at, weight_used")
    .eq("client_id", clientId)
    .eq("routine_exercise_id", routineExerciseId)
    .not("weight_used", "is", null)
    .order("performed_at", { ascending: false })
    .limit(30);
  if (error) throw error;
  const logs = (data ?? []) as { performed_at: string; weight_used: number }[];
  if (logs.length < 2) return { isPR: false, prev: null };
  const [latest, ...rest] = logs;
  const prev = Math.max(...rest.map((l) => l.weight_used));
  return { isPR: latest.weight_used > prev, prev };
}
