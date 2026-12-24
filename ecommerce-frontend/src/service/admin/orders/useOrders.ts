
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getAdminOrders,
  getAdminOrderDetails,
  updateAdminOrderStatus,
} from "./orderApi";

import type { ApiOrder, StatusVariables } from "./types";

export const adminOrderKeys = {
  all: ["admin-orders"] as const,
  details: ["admin-order-details"] as const,
  detail: (orderId: number | string) =>
    [...adminOrderKeys.details, orderId] as const,
};

export const useAdminOrders = () => {
  return useQuery({
    queryKey: adminOrderKeys.all,
    queryFn: getAdminOrders,
  });
};

export const useAdminOrderDetails = (
  orderId: number | string | null,
) => {
  return useQuery({
    queryKey: orderId
      ? adminOrderKeys.detail(orderId)
      : [...adminOrderKeys.details, "none"],
    queryFn: () => getAdminOrderDetails(orderId as number | string),
    enabled: orderId !== null,
  });
};

export const useUpdateAdminOrderStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: StatusVariables) =>
      updateAdminOrderStatus(variables),

    onMutate: async ({ orderId, status }) => {
      await queryClient.cancelQueries({
        queryKey: adminOrderKeys.all,
      });

      const previousOrders =
        queryClient.getQueryData<ApiOrder[]>(adminOrderKeys.all);

      queryClient.setQueryData<ApiOrder[]>(
        adminOrderKeys.all,
        (oldOrders) =>
          oldOrders?.map((order) =>
            String(order.order_id) === String(orderId)
              ? { ...order, status }
              : order,
          ),
      );

      return { previousOrders };
    },

    onError: (_error, _variables, context) => {
      if (context?.previousOrders) {
        queryClient.setQueryData(
          adminOrderKeys.all,
          context.previousOrders,
        );
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: adminOrderKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: adminOrderKeys.details,
      });
    },
  });
};
