-- LaloFit initial schema
-- Run on Supabase: SQL Editor → New Query → Paste → Run.

create extension if not exists "pgcrypto";

-- ───────────────────────── profiles ─────────────────────────
create table if not exists profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null,
  role        text not null check (role in ('admin','client')),
  avatar_url  text,
  phone       text,
  created_at  timestamptz default now()
);

-- Auto-create profile row on auth signup (default role: client)
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email), 'client');
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helper: ¿el usuario actual es admin?
create or replace function public.is_admin() returns boolean
language sql stable as $$
  select exists (
    select 1 from profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- ───────────────────────── exercises ─────────────────────────
create table if not exists exercises (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  muscle_group  text,
  description   text,
  video_url     text,
  created_by    uuid references profiles(id),
  created_at    timestamptz default now()
);

-- ───────────────────────── routines ─────────────────────────
create table if not exists routines (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references profiles(id) on delete cascade,
  name        text not null,
  active      boolean default true,
  created_by  uuid references profiles(id),
  created_at  timestamptz default now()
);

create table if not exists routine_days (
  id          uuid primary key default gen_random_uuid(),
  routine_id  uuid not null references routines(id) on delete cascade,
  weekday     smallint not null check (weekday between 1 and 7),
  title       text,
  rest_day    boolean default false,
  unique (routine_id, weekday)
);

create table if not exists routine_exercises (
  id               uuid primary key default gen_random_uuid(),
  routine_day_id   uuid not null references routine_days(id) on delete cascade,
  exercise_id      uuid not null references exercises(id),
  order_index      int not null default 0,
  sets             int not null,
  reps             text not null,
  rest_seconds     int,
  weight_hint      text,
  notes            text,
  custom_video_url text
);

-- ───────────────────────── diets ─────────────────────────
create table if not exists diets (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references profiles(id) on delete cascade,
  name        text not null,
  total_kcal  int,
  active      boolean default true,
  created_at  timestamptz default now()
);

create table if not exists diet_meals (
  id           uuid primary key default gen_random_uuid(),
  diet_id      uuid not null references diets(id) on delete cascade,
  meal_type    text not null check (meal_type in
                ('desayuno','colacion_am','comida','colacion_pm','cena')),
  description  text not null,
  kcal         int,
  protein_g    int,
  carbs_g      int,
  fat_g        int,
  order_index  int default 0
);

-- ───────────────────────── workout logs (opcional) ─────────────────────────
create table if not exists workout_logs (
  id                    uuid primary key default gen_random_uuid(),
  client_id             uuid not null references profiles(id),
  routine_exercise_id   uuid not null references routine_exercises(id),
  performed_at          timestamptz default now(),
  sets_done             int,
  reps_done             text,
  weight_used           numeric
);

-- ═══════════════════════════════════════════════════════════════
-- Row Level Security
-- ═══════════════════════════════════════════════════════════════
alter table profiles            enable row level security;
alter table exercises           enable row level security;
alter table routines            enable row level security;
alter table routine_days        enable row level security;
alter table routine_exercises   enable row level security;
alter table diets               enable row level security;
alter table diet_meals          enable row level security;
alter table workout_logs        enable row level security;

-- profiles
create policy "self read profile"     on profiles for select using (id = auth.uid() or is_admin());
create policy "self update profile"   on profiles for update using (id = auth.uid() or is_admin());
create policy "admin insert profile"  on profiles for insert with check (is_admin());

-- exercises (catálogo): cualquier autenticado puede leer, solo admin escribe.
create policy "read exercises"        on exercises for select using (auth.role() = 'authenticated');
create policy "admin write exercises" on exercises for all
  using (is_admin()) with check (is_admin());

-- routines
create policy "client reads own routines"
  on routines for select using (client_id = auth.uid() or is_admin());
create policy "admin writes routines"
  on routines for all using (is_admin()) with check (is_admin());

-- routine_days
create policy "client reads own days"
  on routine_days for select using (
    is_admin()
    or exists (select 1 from routines r where r.id = routine_id and r.client_id = auth.uid())
  );
create policy "admin writes days"
  on routine_days for all using (is_admin()) with check (is_admin());

-- routine_exercises
create policy "client reads own exercises"
  on routine_exercises for select using (
    is_admin()
    or exists (
      select 1 from routine_days d
      join routines r on r.id = d.routine_id
      where d.id = routine_day_id and r.client_id = auth.uid()
    )
  );
create policy "admin writes exercises"
  on routine_exercises for all using (is_admin()) with check (is_admin());

-- diets
create policy "client reads own diet"
  on diets for select using (client_id = auth.uid() or is_admin());
create policy "admin writes diet"
  on diets for all using (is_admin()) with check (is_admin());

-- diet_meals
create policy "client reads own meals"
  on diet_meals for select using (
    is_admin()
    or exists (select 1 from diets d where d.id = diet_id and d.client_id = auth.uid())
  );
create policy "admin writes meals"
  on diet_meals for all using (is_admin()) with check (is_admin());

-- workout_logs
create policy "client read/write own logs"
  on workout_logs for all
  using (client_id = auth.uid() or is_admin())
  with check (client_id = auth.uid() or is_admin());

-- ═══════════════════════════════════════════════════════════════
-- Storage: bucket privado para videos
-- ═══════════════════════════════════════════════════════════════
-- Ejecutar en Storage (Dashboard) o:
-- insert into storage.buckets (id, name, public) values ('exercise-videos','exercise-videos', false)
-- on conflict (id) do nothing;
--
-- Policies sugeridas en storage.objects (bucket 'exercise-videos'):
--   - admin: full access
--   - clientes: SELECT solo donde el path empiece con 'clients/{auth.uid()}/'
