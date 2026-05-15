export type Role = "admin" | "client";

export type Profile = {
  id: string;
  full_name: string;
  role: Role;
  avatar_url: string | null;
  phone: string | null;
  created_at: string;
};

export type Routine = {
  id: string;
  client_id: string;
  name: string;
  active: boolean;
  created_by: string | null;
  created_at: string;
};

export type RoutineDay = {
  id: string;
  routine_id: string;
  weekday: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  title: string | null;
  rest_day: boolean;
};

export type Exercise = {
  id: string;
  name: string;
  muscle_group: string | null;
  description: string | null;
  video_url: string | null;
  created_by: string | null;
};

export type RoutineExercise = {
  id: string;
  routine_day_id: string;
  exercise_id: string;
  order_index: number;
  sets: number;
  reps: string;
  rest_seconds: number | null;
  weight_hint: string | null;
  notes: string | null;
  custom_video_url: string | null;
  exercise?: Exercise;
};

export type MealType =
  | "desayuno"
  | "colacion_am"
  | "comida"
  | "colacion_pm"
  | "cena";

export type Diet = {
  id: string;
  client_id: string;
  name: string;
  total_kcal: number | null;
  active: boolean;
  created_at: string;
};

export type DietMeal = {
  id: string;
  diet_id: string;
  meal_type: MealType;
  description: string;
  kcal: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
  order_index: number;
};

export const WEEKDAYS = [
  { id: 1, short: "Lun", long: "Lunes" },
  { id: 2, short: "Mar", long: "Martes" },
  { id: 3, short: "Mié", long: "Miércoles" },
  { id: 4, short: "Jue", long: "Jueves" },
  { id: 5, short: "Vie", long: "Viernes" },
  { id: 6, short: "Sáb", long: "Sábado" },
  { id: 7, short: "Dom", long: "Domingo" },
] as const;
