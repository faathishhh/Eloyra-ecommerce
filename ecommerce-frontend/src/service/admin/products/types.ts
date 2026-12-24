
export interface ProductVariant {
  id: number;
  name?: string | null;
  sku?: string | null;
  price?: number | string | null;
  stock: number;
  is_active: boolean;
}

export interface ProductImage {
  id?: number;
  image_url?: string | null;
  [key: string]: unknown;
}

export type StockStatus = "In Stock" | "Low Stock" | "Out of Stock";

export interface Product {
  id: number | string;
  name: string;
  slug?: string;
  category: string;
  description?: string | null;
  price?: number | string | null;
  stock: number;
  status: StockStatus;
  image?: string | null;
  is_active?: boolean;
  variants: number | ProductVariant[];
  images?: ProductImage[];
  attributes?: unknown[];
  created_at?: string;
  updated_at?: string;
}

export interface InventoryOverview {
  in_stock_products: number;
  low_stock_products: number;
  out_of_stock_products: number;
}

export interface CatalogueSummary {
  total_products: number;
  category_count: number;
  total_stock: number;
}

export interface DashboardProductsResponse {
  total_products: number;
  total_stock: number;
  low_stock_products: number;
  out_of_stock_products: number;
  inventory_overview: InventoryOverview;
  catalogue_summary: CatalogueSummary;
  products: Product[];
}

export interface ApiErrorData {
  detail?: string;
  message?: string;
}
