import { supabase } from "./client";
import type { Exercise } from "@/types/db";

export async function listExercises(): Promise<Exercise[]> {
  const { data, error } = await supabase
    .from("exercises")
    .select("*")
    .order("name");
  if (error) throw error;
  return data ?? [];
}

export async function getExercise(id: string): Promise<Exercise | null> {
  const { data, error } = await supabase
    .from("exercises")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

export async function createExercise(input: {
  name: string;
  muscleGroup?: string | null;
  description?: string | null;
  videoUrl?: string | null;
}): Promise<Exercise> {
  const { data, error } = await supabase
    .from("exercises")
    .insert({
      name: input.name,
      muscle_group: input.muscleGroup ?? null,
      description: input.description ?? null,
      video_url: input.videoUrl ?? null,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateExercise(
  id: string,
  patch: Partial<Pick<Exercise, "name" | "muscle_group" | "description" | "video_url">>,
): Promise<Exercise> {
  const { data, error } = await supabase
    .from("exercises")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteExercise(id: string) {
  const { error } = await supabase.from("exercises").delete().eq("id", id);
  if (error) throw error;
}
