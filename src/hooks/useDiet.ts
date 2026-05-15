import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createDiet,
  deleteDiet,
  deleteDietMeal,
  getActiveDiet,
  getDietMeals,
  updateDiet,
  upsertDietMeal,
} from "@/services/supabase/diets";
import type { Diet, DietMeal } from "@/types/db";

export function useActiveDiet(clientId: string | undefined) {
  return useQuery({
    queryKey: ["diet", "active", clientId],
    queryFn: () => getActiveDiet(clientId!),
    enabled: !!clientId,
  });
}

export function useDietMeals(dietId: string | undefined) {
  return useQuery({
    queryKey: ["diet", dietId, "meals"],
    queryFn: () => getDietMeals(dietId!),
    enabled: !!dietId,
  });
}

export function useCreateDiet(clientId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { name: string; totalKcal?: number | null }) =>
      createDiet({ clientId: clientId!, ...vars }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["diet", "active", clientId] });
    },
  });
}

export function useUpdateDiet(clientId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: string; patch: Partial<Diet> }) =>
      updateDiet(vars.id, vars.patch),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["diet", "active", clientId] });
    },
  });
}

export function useDeleteDiet(clientId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteDiet(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["diet", "active", clientId] });
    },
  });
}

export function useUpsertDietMeal(dietId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (meal: Partial<DietMeal>) => upsertDietMeal(meal),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["diet", dietId, "meals"] });
    },
  });
}

export function useDeleteDietMeal(dietId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteDietMeal(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["diet", dietId, "meals"] });
    },
  });
}
