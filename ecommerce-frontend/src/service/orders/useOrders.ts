
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  getMyOrders,
  getOrderDetails,
  downloadOrderInvoice,
} from "./orderApi";

export const orderKeys = {
  all: ["orders"] as const,
  myOrders: () => [...orderKeys.all, "my-orders"] as const,
  detail: (id: string) => [...orderKeys.all, "detail", id] as const,
};

export const useMyOrders = () => {
  return useQuery({
    queryKey: orderKeys.myOrders(),
    queryFn: getMyOrders,
    staleTime: 1000 * 60 * 2,
  });
};

export const useOrderDetails = (id: string) => {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => getOrderDetails(id),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 2,
  });
};

export const useDownloadOrderInvoice = () => {
  return useMutation({
    mutationFn: (id: string) => downloadOrderInvoice(id),
  });
};
