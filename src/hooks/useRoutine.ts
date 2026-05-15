import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createRoutineWithDays,
  deleteRoutine,
  getActiveRoutineForClient,
  getExercisesForDay,
  getRoutineDays,
  getRoutineExercise,
  reorderRoutineExercises,
  updateRoutineDay,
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

export function useCreateRoutine(clientId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { name: string; createdBy: string }) =>
      createRoutineWithDays({ clientId: clientId!, ...vars }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["routine", "active", clientId] });
    },
  });
}

export function useDeleteRoutine(clientId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (routineId: string) => deleteRoutine(routineId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["routine", "active", clientId] });
    },
  });
}

export function useUpdateRoutineDay(routineId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: {
      id: string;
      patch: { title?: string | null; rest_day?: boolean };
    }) => updateRoutineDay(vars.id, vars.patch),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["routine", routineId, "days"] });
    },
  });
}

export function useReorderExercises(routineDayId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ordered: { id: string; order_index: number }[]) =>
      reorderRoutineExercises(ordered),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["routine-day", routineDayId, "exercises"],
      });
    },
  });
}
