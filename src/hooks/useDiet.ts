import { useQuery } from "@tanstack/react-query";
import { getActiveDiet, getDietMeals } from "@/services/supabase/diets";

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
