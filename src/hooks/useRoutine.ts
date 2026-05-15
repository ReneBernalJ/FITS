import { useQuery } from "@tanstack/react-query";
import {
  getActiveRoutineForClient,
  getExercisesForDay,
  getRoutineDays,
  getRoutineExercise,
} from "@/services/supabase/routines";

export function useActiveRoutine(clientId: string | undefined) {
  return useQuery({
    queryKey: ["routine", "active", clientId],
    queryFn: () => getActiveRoutineForClient(clientId!),
    enabled: !!clientId,
  });
}

export function useRoutineDays(routineId: string | undefined) {
  return useQuery({
    queryKey: ["routine", routineId, "days"],
    queryFn: () => getRoutineDays(routineId!),
    enabled: !!routineId,
  });
}

export function useDayExercises(routineDayId: string | undefined) {
  return useQuery({
    queryKey: ["routine-day", routineDayId, "exercises"],
    queryFn: () => getExercisesForDay(routineDayId!),
    enabled: !!routineDayId,
  });
}

export function useRoutineExercise(id: string | undefined) {
  return useQuery({
    queryKey: ["routine-exercise", id],
    queryFn: () => getRoutineExercise(id!),
    enabled: !!id,
  });
}
