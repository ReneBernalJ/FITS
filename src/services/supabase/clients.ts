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

export async function createClientAccount(input: {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<{ user_id: string; email: string }> {
  const { data, error } = await supabase.functions.invoke("create-client", {
    body: {
      full_name: input.fullName,
      email: input.email,
      password: input.password,
      phone: input.phone,
    },
  });
  if (error) {
    // Las Edge Functions devuelven el body de error en error.context.
    const ctx: any = (error as any).context;
    const msg = ctx?.error ?? error.message;
    throw new Error(msg);
  }
  if (data?.error) throw new Error(data.error);
  return data;
}
