
export interface Inventory {
  id: number;
  variant: number;
  quantity: number;
  reorder_level: number;
  updated_at: string;
}

export interface ProductVariant {
  id: number;
  product: number;
  name: string;
  sku: string;
  price: number | string;
  stock: number;
  is_active: boolean;
}

export interface Product {
  id: number;
  name: string;
}

export interface StockMovement {
  id: number;
  inventory: number;
  movement_type: "in" | "out";
  quantity: number;
  reference: string;
  note: string;
  created_by: number | null;
  created_at: string;
}

export interface InventoryRow extends Inventory {
  variantInfo?: ProductVariant;
  productName: string;
}

export interface MovementForm {
  inventory: string;
  movement_type: "in" | "out";
  quantity: string;
  reference: string;
  note: string;
}

export interface CreateInventoryInput {
  variant: number;
  quantity: number;
  reorder_level: number;
}

export interface UpdateInventoryInput {
  id: number;
  reorder_level: number;
}

export interface CreateStockMovementInput {
  inventory: number;
  movement_type: "in" | "out";
  quantity: number;
  reference: string;
  note: string;
}

export type ApiList<T> =
  | T[]
  | {
      results?: T[];
    };
