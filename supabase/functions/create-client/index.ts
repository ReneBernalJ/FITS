// Edge Function: crea un usuario nuevo y deja al admin con su sesión intacta.
// Deploy:  supabase functions deploy create-client
// Llamada desde el cliente: supabase.functions.invoke("create-client", { body: {...} })
//
// Variables que Supabase inyecta automáticamente en tiempo de ejecución:
//   SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
//
// El trigger SQL `handle_new_user` se encarga de insertar el profile con
// role='client' usando el full_name de user_metadata.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return json({ error: "Missing authorization" }, 401);

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  // Cliente con el JWT del llamante para verificar identidad y rol.
  const userClient = createClient(SUPABASE_URL, ANON_KEY, {
    global: { headers: { Authorization: authHeader } },
  });

  const { data: userData, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userData.user) return json({ error: "Unauthorized" }, 401);

  const { data: profile } = await userClient
    .from("profiles")
    .select("role")
    .eq("id", userData.user.id)
    .single();
  if (profile?.role !== "admin") return json({ error: "Forbidden" }, 403);

  let payload: { email?: string; password?: string; full_name?: string; phone?: string };
  try {
    payload = await req.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const { email, password, full_name, phone } = payload;
  if (!email || !password || !full_name) {
    return json({ error: "Faltan campos obligatorios" }, 400);
  }
  if (password.length < 6) {
    return json({ error: "La contraseña debe tener al menos 6 caracteres" }, 400);
  }

  // Cliente con service role para crear el usuario.
  const admin = createClient(SUPABASE_URL, SERVICE_KEY);
  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name, phone: phone ?? null },
  });
  if (createErr || !created.user) {
    return json({ error: createErr?.message ?? "No se pudo crear el usuario" }, 400);
  }

  // Si pasaron teléfono, lo guardamos en profiles (el trigger no lo hace).
  if (phone) {
    await admin.from("profiles").update({ phone }).eq("id", created.user.id);
  }

  return json({ user_id: created.user.id, email: created.user.email });
});
