import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createWorkoutLog,
  deleteWorkoutLog,
  getTodayLog,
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
    },
  });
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
    },
  });
}
