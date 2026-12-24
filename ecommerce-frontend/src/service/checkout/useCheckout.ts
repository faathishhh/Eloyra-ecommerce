
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { AxiosError } from "axios";

import {
  getCheckoutData,
  createDeliveryAddress,
  createOrder,
} from "./checkoutApi";

import type {
  Address,
  AddressFormData,
  ApiErrorData,
  CreatedOrder,
  PlaceOrderInput,
} from "./types";

export const checkoutKeys = {
  all: ["checkout-data"] as const,
};

// Fetch checkout information.
export const useCheckoutData = () => {
  return useQuery({
    queryKey: checkoutKeys.all,
    queryFn: getCheckoutData,
    staleTime: 1000 * 60 * 2,
  });
};

// Add a delivery address.
export const useAddDeliveryAddress = () => {
  const queryClient = useQueryClient();

  return useMutation<
    Address,
    AxiosError<ApiErrorData>,
    AddressFormData
  >({
    mutationFn: createDeliveryAddress,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: checkoutKeys.all,
      });
    },
  });
};

// Place an order.
export const usePlaceOrder = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CreatedOrder,
    AxiosError<ApiErrorData> | Error,
    PlaceOrderInput
  >({
    mutationFn: createOrder,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: checkoutKeys.all,
        }),
        queryClient.invalidateQueries({
          queryKey: ["cart-page"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["cart-drawer"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["navbar-cart-count"],
        }),
      ]);

      window.dispatchEvent(new Event("cartUpdated"));
    },
  });
};
