
import { useQuery } from "@tanstack/react-query";
import { getAdminPayments } from "./paymentApi";

export const adminPaymentKeys = {
  all: ["admin-payments"] as const,
};

export const useAdminPayments = () =>
  useQuery({
    queryKey: adminPaymentKeys.all,
    queryFn: getAdminPayments,
  });
