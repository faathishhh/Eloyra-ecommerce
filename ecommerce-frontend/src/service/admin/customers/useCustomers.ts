
import { useQuery } from "@tanstack/react-query";
import {
  getAdminCustomers,
  getAdminCustomerDetails,
} from "./customerApi";

export const adminCustomerKeys = {
  all: ["admin-customers"] as const,
  details: () => [...adminCustomerKeys.all, "details"] as const,
  detail: (id: number | string) =>
    [...adminCustomerKeys.details(), id] as const,
};

export const useAdminCustomers = () =>
  useQuery({
    queryKey: adminCustomerKeys.all,
    queryFn: getAdminCustomers,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });

export const useAdminCustomerDetails = (
  customerId: number | string | null,
) =>
  useQuery({
    queryKey: adminCustomerKeys.detail(customerId ?? ""),
    queryFn: () => getAdminCustomerDetails(customerId!),
    enabled: customerId !== null,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
