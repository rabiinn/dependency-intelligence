import { useQuery } from "@tanstack/react-query";
import { getImpact } from "./client";

export function useImpact(serviceId: string) {
  return useQuery({
    queryKey: ["impact", serviceId],
    queryFn: () => getImpact(serviceId),
  });
}
