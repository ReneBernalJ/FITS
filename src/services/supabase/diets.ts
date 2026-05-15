import { supabase } from "./client";
import type { Diet, DietMeal } from "@/types/db";

export async function getActiveDiet(clientId: string): Promise<Diet | null> {
  const { data, error } = await supabase
    .from("diets")
    .select("*")
    .eq("client_id", clientId)
    .eq("active", true)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getDietMeals(dietId: string): Promise<DietMeal[]> {
  const { data, error } = await supabase
    .from("diet_meals")
    .select("*")
    .eq("diet_id", dietId)
    .order("order_index");
  if (error) throw error;
  return data ?? [];
}

export async function createDiet(opts: {
  clientId: string;
  name: string;
  totalKcal?: number | null;
}): Promise<Diet> {
  // Desactivar dietas previas.
  await supabase
    .from("diets")
    .update({ active: false })
    .eq("client_id", opts.clientId)
    .eq("active", true);

  const { data, error } = await supabase
    .from("diets")
    .insert({
      client_id: opts.clientId,
      name: opts.name,
      total_kcal: opts.totalKcal ?? null,
      active: true,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateDiet(
  id: string,
  patch: Partial<Pick<Diet, "name" | "total_kcal" | "active">>,
) {
  const { data, error } = await supabase
    .from("diets")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteDiet(id: string) {
  const { error } = await supabase.from("diets").delete().eq("id", id);
  if (error) throw error;
}

export async function upsertDietMeal(meal: Partial<DietMeal>) {
  const { data, error } = await supabase
    .from("diet_meals")
    .upsert(meal)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteDietMeal(id: string) {
  const { error } = await supabase.from("diet_meals").delete().eq("id", id);
  if (error) throw error;
}
