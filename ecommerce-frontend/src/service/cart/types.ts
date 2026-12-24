export interface ApiCollection<T> {
  results?: T[];
}

export type ApiListResponse<T> = T[] | ApiCollection<T>;

export interface CartResponse {
  id: number;
  user: number | string;
  items: CartItem[];
  item_count: number;
  total: number | string;
}

export interface CartItem {
  id: number;
  cart: number | string;
  variant: number | string;
  quantity: number | string;
}

export interface CartProduct {
  id: number;
  name: string;
  price: number | string;
}

export interface CartVariant {
  id: number;
  product: number | string;
  colour?: string | null;
  size?: string | null;
  sku?: string | null;
}

export interface CartProductImage {
  product: number | string;
  image_url?: string | null;
  alt_text?: string;
  sort_order?: number;
}

export interface CartDisplayItem extends CartItem {
  variantDetails: CartVariant | null;
  productDetails: CartProduct | null;
  image: string;
}

export interface AddToCartInput {
  productId: number | string;
  productName: string;
  variantId: number | string;
  quantity?: number;
}

export interface UpdateQuantityInput {
  itemId: number;
  quantity: number;
}