import { useQuery } from "@tanstack/react-query";
import { checkAdminAccess } from "./adminAccessApi";

export const adminAccessKeys = {
  all: ["admin-access"] as const,
};

export const useAdminAccess = (enabled: boolean) => {
  return useQuery({
    queryKey: adminAccessKeys.all,
    queryFn: checkAdminAccess,
    enabled,
    retry: false,
    staleTime: 1000 * 60 * 5,
  });
};