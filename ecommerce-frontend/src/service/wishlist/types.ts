export interface Wishlist {
  id: number | string;
  user: number | string;
}

export interface WishlistItem {
  id: number | string;
  wishlist: number | string;
  product: number | string;
}

export interface WishlistMutationResult {
  productId: number;
  added: boolean;
  message: string;
}

export interface WishlistToggleInput {
  userId: string | number;
  productId: number | string;
}

export interface ApiCollection<T> {
  results?: T[];
}

export type ApiListResponse<T> = T[] | ApiCollection<T>;

export interface WishlistProduct {
  id: number | string;
  name: string;
  description?: string | null;
  price: number | string;
}

export interface WishlistProductImage {
  id: number | string;
  product: number | string;
  image_url?: string | null;
  sort_order?: number;
}

export interface WishlistProductVariant {
  id: number | string;
  product: number | string;
  name: string;
  price: number | string;
  stock: number | string;
  is_active: boolean;
}

export interface WishlistProductItem extends WishlistItem {
  variantData: WishlistProductVariant | null;
  productData: WishlistProduct;
  image: string;
  availableVariant: WishlistProductVariant | null;
}

export interface WishlistApiError {
  detail?: string;
  message?: string;
  [key: string]: unknown;
}