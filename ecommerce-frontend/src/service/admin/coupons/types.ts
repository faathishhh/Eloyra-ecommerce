
export interface Coupon {
  id: number;
  code: string;
  description: string;
  discount_type: "percentage" | "fixed";
  discount_value: number | string;
  min_order_amount: number | string;
  max_discount_amount: number | string | null;
  starts_at: string | null;
  expires_at: string | null;
  usage_limit: number | null;
  per_user_limit: number;
  is_active: boolean;
  usage_count: number;
  created_at: string;
}

export interface CouponForm {
  code: string;
  description: string;
  discount_type: "percentage" | "fixed";
  discount_value: string;
  min_order_amount: string;
  max_discount_amount: string;
  starts_at: string;
  expires_at: string;
  usage_limit: string;
  per_user_limit: string;
  is_active: boolean;
}

export interface CouponPayload {
  code: string;
  description: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_amount: number;
  max_discount_amount: number | null;
  starts_at: string | null;
  expires_at: string | null;
  usage_limit: number | null;
  per_user_limit: number;
  is_active: boolean;
}

export type CouponListResponse =
  | Coupon[]
  | {
      results?: Coupon[];
    };

export interface SaveCouponVariables {
  id: number | null;
  payload: CouponPayload;
}
