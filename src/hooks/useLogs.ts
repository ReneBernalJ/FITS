import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createWorkoutLog,
  deleteWorkoutLog,
  getActiveClientsTodayCount,
  getExerciseHistory,
  getTodayLog,
  getTodayLogsForClient,
} from "@/services/supabase/logs";

export function useTodayLog(
  clientId: string | undefined,
  routineExerciseId: string | undefined,
) {
  return useQuery({
    queryKey: ["workout-log", "today", clientId, routineExerciseId],
    queryFn: () => getTodayLog(clientId!, routineExerciseId!),
    enabled: !!clientId && !!routineExerciseId,
  });
}

export function useMarkExerciseDone(
  clientId: string | undefined,
  routineExerciseId: string | undefined,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars?: {
      setsDone?: number;
      repsDone?: string;
      weightUsed?: number;
    }) =>
      createWorkoutLog({
        clientId: clientId!,
        routineExerciseId: routineExerciseId!,
        ...vars,
      }),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["workout-log", "today", clientId, routineExerciseId],
      });
      qc.invalidateQueries({ queryKey: ["workout-log", "today-all", clientId] });
      qc.invalidateQueries({
        queryKey: ["workout-log", "history", clientId, routineExerciseId],
      });
    },
  });
}

export function useExerciseHistory(
  clientId: string | undefined,
  routineExerciseId: string | undefined,
) {
  return useQuery({
    queryKey: ["workout-log", "history", clientId, routineExerciseId],
    queryFn: () => getExerciseHistory(clientId!, routineExerciseId!),
    enabled: !!clientId && !!routineExerciseId,
  });
}

export function useActiveClientsTodayCount() {
  return useQuery({
    queryKey: ["workout-log", "active-clients-today"],
    queryFn: getActiveClientsTodayCount,
    // Refresca cada vez que se vuelve a la pantalla.
    staleTime: 60 * 1000,
  });
}

export function useTodayLogsForClient(clientId: string | undefined) {
  const q = useQuery({
    queryKey: ["workout-log", "today-all", clientId],
    queryFn: () => getTodayLogsForClient(clientId!),
    enabled: !!clientId,
  });
  const doneIds = useMemo(
    () => new Set((q.data ?? []).map((l) => l.routine_exercise_id)),
    [q.data],
  );
  return { ...q, doneIds };
}

export function useUnmarkExerciseDone(
  clientId: string | undefined,
  routineExerciseId: string | undefined,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (logId: string) => deleteWorkoutLog(logId),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["workout-log", "today", clientId, routineExerciseId],
      });
      qc.invalidateQueries({ queryKey: ["workout-log", "today-all", clientId] });
      qc.invalidateQueries({
        queryKey: ["workout-log", "history", clientId, routineExerciseId],
      });
    },
  });
}
