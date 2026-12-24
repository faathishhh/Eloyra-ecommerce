
export interface CustomerOrder {
  id: number;
  order_number?: string;
  status?: string;
  date?: string;
  total_amount?: number | string;
  payment_status?: string;
}

export interface Customer {
  id: number | string;
  name: string;
  email?: string | null;
  joined_date?: string | null;
  orders?: number | string | null;
  total_spent?: number | string | null;
  status: "active" | "inactive" | string;
}

export interface CustomerDetails extends Customer {
  phone?: string | null;
  is_email_verified?: boolean;
  order_history?: CustomerOrder[];
}

export interface CustomersApiResponse {
  total_customers: number;
  active_customers: number;
  inactive_customers: number;
  total_orders: number;
  total_spending: number | string;
  average_spending: number | string;
  customers: Customer[];
}

