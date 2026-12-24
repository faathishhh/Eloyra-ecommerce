
import API from "../../../api/axios";
import type {
  Coupon,
  CouponListResponse,
  CouponPayload,
} from "./types";

export const getAdminCoupons = async (): Promise<Coupon[]> => {
  const response = await API.get<CouponListResponse>("coupons/");
  const data = response.data;

  return Array.isArray(data) ? data : data.results ?? [];
};

export const saveAdminCoupon = async ({
  id,
  payload,
}: {
  id: number | null;
  payload: CouponPayload;
}): Promise<Coupon> => {
  if (id !== null) {
    const response = await API.patch<Coupon>(
      `coupons/${id}/`,
      payload,
    );

    return response.data;
  }

  const response = await API.post<Coupon>("coupons/", payload);
  return response.data;
};

export const deleteAdminCoupon = async (
  id: number,
): Promise<void> => {
  await API.delete(`coupons/${id}/`);
};
