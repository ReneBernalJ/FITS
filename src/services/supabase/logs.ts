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
