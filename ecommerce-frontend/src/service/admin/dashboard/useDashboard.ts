
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getAdminDashboard } from "./dashboardApi";

export const dashboardKeys = {
  all: ["admin-dashboard"] as const,
};

export const useAdminDashboard = () =>
  useQuery({
    queryKey: dashboardKeys.all,
    queryFn: getAdminDashboard,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
    meta: {
      onError: () => toast.error("Unable to load dashboard data."),
    },
  });
