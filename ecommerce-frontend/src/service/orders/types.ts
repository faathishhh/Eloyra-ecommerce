
export interface OrderItem {
  id: number | string;
  product_image?: string | null;
  product_name?: string | null;
  colour?: string | null;
  size?: string | null;
  sku?: string | null;
  quantity?: number | string | null;
  price?: number | string | null;
  line_total?: number | string | null;
}

export interface Address {
  full_name?: string | null;
  phone?: string | null;
  address_line?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  country?: string | null;
}

export interface Payment {
  payment_method?: string | null;
  payment_status?: string | null;
}

export interface Order {
  id: number | string;
  status?: string | null;
  order_date?: string | null;
  total_amount?: number | string | null;
  order_items?: OrderItem[];
  address_details?: Address | null;
  payment?: Payment | null;
  payment_method?: string | null;
}

export interface ApiListResponse<T> {
  results?: T[];
}

export type ApiList<T> = T[] | ApiListResponse<T>;

export interface OrderDetailsItem {
  id: number | string;
  product_name?: string | null;
  size?: string | null;
  colour?: string | null;
  quantity?: number | string | null;
  price?: number | string | null;
  line_total?: number | string | null;
}

export interface OrderAddress {
  full_name?: string | null;
  phone?: string | null;
  address_line?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  country?: string | null;
}

export interface OrderDetails {
  id: number | string;
  order_date?: string | null;
  status?: string | null;
  total_amount?: number | string | null;
  order_items?: OrderDetailsItem[];
  address_details?: OrderAddress | null;
}

export interface Shipment {
  id: number | string;
  order: number | string;
  shipment_status?: string | null;
  courier_name?: string | null;
  tracking_number?: string | null;
  shipped_at?: string | null;
  delivered_at?: string | null;
}

export interface TrackingUpdate {
  id: number | string;
  shipment: number | string;
  status?: string | null;
  updated_at?: string | null;
  location?: string | null;
  description?: string | null;
}

export interface OrderDetailsData {
  order: OrderDetails;
  shipment: Shipment | null;
  trackingUpdates: TrackingUpdate[];
}
