
export interface RecentOrder {
  order_id: number;
  customer: string;
  date: string;
  amount: number | string;
  status: string;
}

export interface DashboardData {
  total_orders: number;
  total_products: number;
  total_customers: number;
  total_categories: number;
  order_overview: {
    pending: number;
    confirmed: number;
    delivered: number;
  };
  total_revenue: number | string;
  recent_orders: RecentOrder[];
}
