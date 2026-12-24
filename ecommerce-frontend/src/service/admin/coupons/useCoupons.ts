
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { AxiosError } from "axios";

import {
  getAdminCoupons,
  saveAdminCoupon,
  deleteAdminCoupon,
} from "./couponApi";

import type {
  Coupon,
  SaveCouponVariables,
} from "./types";

export const adminCouponKeys = {
  all: ["admin-coupons"] as const,
};

export const useAdminCoupons = () =>
  useQuery({
    queryKey: adminCouponKeys.all,
    queryFn: getAdminCoupons,
  });

export const useSaveAdminCoupon = () => {
  const queryClient = useQueryClient();

  return useMutation<
    Coupon,
    AxiosError<Record<string, unknown>>,
    SaveCouponVariables
  >({
    mutationFn: saveAdminCoupon,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: adminCouponKeys.all,
      });
    },
  });
};

export const useDeleteAdminCoupon = () => {
  const queryClient = useQueryClient();

  return useMutation<void, AxiosError, number>({
    mutationFn: deleteAdminCoupon,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: adminCouponKeys.all,
      });
    },
  });
};
