import { supabase } from "./client";
import type { Routine, RoutineDay, RoutineExercise } from "@/types/db";

export async function getActiveRoutineForClient(
  clientId: string,
): Promise<Routine | null> {
  const { data, error } = await supabase
    .from("routines")
    .select("*")
    .eq("client_id", clientId)
    .eq("active", true)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getRoutineDays(routineId: string): Promise<RoutineDay[]> {
  const { data, error } = await supabase
    .from("routine_days")
    .select("*")
    .eq("routine_id", routineId)
    .order("weekday");
  if (error) throw error;
  return data ?? [];
}

export async function getExercisesForDay(
  routineDayId: string,
): Promise<RoutineExercise[]> {
  const { data, error } = await supabase
    .from("routine_exercises")
    .select("*, exercise:exercises(*)")
    .eq("routine_day_id", routineDayId)
    .order("order_index");
  if (error) throw error;
  return (data as RoutineExercise[]) ?? [];
}

export async function getRoutineExercise(id: string): Promise<RoutineExercise | null> {
  const { data, error } = await supabase
    .from("routine_exercises")
    .select("*, exercise:exercises(*)")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data as RoutineExercise;
}

export async function upsertRoutineExercise(input: Partial<RoutineExercise>) {
  const { data, error } = await supabase
    .from("routine_exercises")
    .upsert(input)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteRoutineExercise(id: string) {
  const { error } = await supabase.from("routine_exercises").delete().eq("id", id);
  if (error) throw error;
}

// ─── Creación / edición de rutina completa ────────────────────────────

export async function createRoutineWithDays(opts: {
  clientId: string;
  name: string;
  createdBy: string;
}): Promise<Routine> {
  // Desactivar rutinas previas para que solo haya una activa.
  await supabase
    .from("routines")
    .update({ active: false })
    .eq("client_id", opts.clientId)
    .eq("active", true);

  const { data: routine, error } = await supabase
    .from("routines")
    .insert({
      client_id: opts.clientId,
      name: opts.name,
      active: true,
      created_by: opts.createdBy,
    })
    .select()
    .single();
  if (error) throw error;

  // Crear los 7 días (todos vacíos, no rest_day por defecto).
  const days = [1, 2, 3, 4, 5, 6, 7].map((weekday) => ({
    routine_id: routine.id,
    weekday,
    rest_day: false,
  }));
  const { error: daysErr } = await supabase.from("routine_days").insert(days);
  if (daysErr) throw daysErr;

  return routine;
}

export async function updateRoutineDay(
  id: string,
  patch: Partial<Pick<RoutineDay, "title" | "rest_day">>,
) {
  const { data, error } = await supabase
    .from("routine_days")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteRoutine(id: string) {
  const { error } = await supabase.from("routines").delete().eq("id", id);
  if (error) throw error;
}

export async function reorderRoutineExercises(
  ordered: { id: string; order_index: number }[],
) {
  // Supabase no tiene tx multi-statement por REST; hacemos updates en paralelo.
  await Promise.all(
    ordered.map((o) =>
      supabase
        .from("routine_exercises")
        .update({ order_index: o.order_index })
        .eq("id", o.id),
    ),
  );
}
