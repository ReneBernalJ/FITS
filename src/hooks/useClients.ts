import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createClientAccount,
  getClient,
  listClients,
} from "@/services/supabase/clients";

export function useClients() {
  return useQuery({ queryKey: ["clients"], queryFn: listClients });
}

export function useClient(id: string | undefined) {
  return useQuery({
    queryKey: ["client", id],
    queryFn: () => getClient(id!),
    enabled: !!id,
  });
}

export function useCreateClient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createClientAccount,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["clients"] });
    },
  });
}
