import { useQuery } from "@tanstack/react-query";
import { getClient, listClients } from "@/services/supabase/clients";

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
