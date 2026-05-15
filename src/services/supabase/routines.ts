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
