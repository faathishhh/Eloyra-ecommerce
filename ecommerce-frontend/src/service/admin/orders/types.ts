
export interface OrderAddress {
  full_name?: string | null;
  phone?: string | null;
  address_line?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | number | null;
  country?: string | null;
}

export interface OrderItem {
  id?: number | string;
  product_name?: string | null;
  variant_attributes?: string | null;
  sku?: string | null;
  image?: string | null;
  quantity?: number | string | null;
  unit_price?: number | string | null;
  line_total?: number | string | null;
}

export interface ApiOrder {
  order_id: number | string;
  customer_name?: string | null;
  customer_email?: string | null;
  date?: string | null;
  amount?: number | string | null;
  payment?: string | null;
  status?: string | null;
}

export interface ApiOrdersResponse {
  total_orders?: number;
  pending_orders?: number;
  confirmed_orders?: number;
  delivered_orders?: number;
  orders?: ApiOrder[];
}

export interface OrderDetailResponse {
  id: number | string;
  order_number?: string;
  status?: string | null;
  order_date?: string | null;
  subtotal?: number | string | null;
  discount_amount?: number | string | null;
  total_amount?: number | string | null;
  coupon_code?: string | null;
  payment_method?: string | null;
  payment_status?: string | null;
  items?: OrderItem[] | null;
  shipping_address?: OrderAddress | null;
}

export interface Order {
  id: number | string;
  customer: string;
  email: string;
  date: string;
  amount: number;
  status: string;
  payment: string;
  items: number;
  address: string;
  orderItems: OrderItem[];
}

export interface StatusVariables {
  orderId: number | string;
  status: string;
}

export interface StatusMutationResult {
  orderId: number | string;
  status: string;
}

export interface ApiErrorData {
  detail?: string;
  message?: string;
  new_status?: string[];
}
