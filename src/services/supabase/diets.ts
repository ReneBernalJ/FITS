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

export async function upsertDietMeal(meal: Partial<DietMeal>) {
  const { data, error } = await supabase
    .from("diet_meals")
    .upsert(meal)
    .select()
    .single();
  if (error) throw error;
  return data;
}
