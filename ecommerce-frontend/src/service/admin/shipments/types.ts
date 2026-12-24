export type Id = number | string;

export interface ApiList<T> {
  results?: T[];
}

export interface ApiErrorData {
  detail?: string;
  message?: string;
}

export interface Order {
  order_id: number;
  customer_name: string;
  customer_email: string;
  date: string;
  amount: string | number;
  payment: string;
  status: string;
}

export interface Shipment {
  id: Id;
  order: Id;
  carrier: string;
  tracking_number: string;
  status: string;
  estimated_delivery?: string | null;
  shipped_at?: string | null;
  delivered_at?: string | null;
  created_at?: string;
  updated_at?: string;
  tracking_events?: TrackingUpdate[];
  [key: string]: unknown;
}

export interface TrackingUpdate {
  id: Id;
  shipment: Id;
  status: string;
  location: string;
  description: string;
  created_at: string;
}

export interface ShipmentFormValues {
  order: string;
  courier_name: string;
  tracking_number: string;
}

export interface TrackingFormValues {
  shipment: string;
  status: string;
  location: string;
  description: string;
}

export interface UpdateShipmentVariables {
  shipmentId: Id;
  status: string;
}

export interface CreateTrackingPayload {
  shipment: number;
  status: string;
  location: string;
  description: string;
}

export interface CreateShipmentPayload {
  order: number;
  carrier: string;
  tracking_number: string;
}

export interface ShipmentOrdersResponse {
  total_orders: number;
  pending_orders: number;
  confirmed_orders: number;
  delivered_orders: number;
  orders: Order[];
}

export interface UpdateShipmentContext {
  previousShipments?: Shipment[];
}