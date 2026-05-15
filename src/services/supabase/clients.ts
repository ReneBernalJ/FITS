import { supabase } from "./client";
import type { Profile } from "@/types/db";

export async function listClients(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "client")
    .order("full_name");
  if (error) throw error;
  return data ?? [];
}

export async function getClient(id: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}
