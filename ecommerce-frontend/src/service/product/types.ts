
export interface ApiCollection<T> {
  results?: T[];
}

export type ApiListResponse<T> = T[] | ApiCollection<T>;

export interface ShopProduct {
  id: number | string;
  name: string;
  description?: string | null;
  price: number | string;
  category?: number | string | null;
}

export interface Category {
  id: number | string;
  name: string;
}

export interface ProductVariant {
  id: number | string;
  product: number | string;
  name?: string;
  sku?: string;
  price?: number | string;
  stock: number | string;
  is_active?: boolean;
  colour?: string | null;
  size?: string | null;
}

export interface ProductImage {
  id: number | string;
  product: number | string;
  image_url?: string | null;
  alt_text?: string | null;
  sort_order?: number;
}

export interface ShopCatalog {
  products: ShopProduct[];
  images: ProductImage[];
  variants: ProductVariant[];
  categories: Category[];
}

export interface ProductDetailsData {
  product: ShopProduct;
  images: ProductImage[];
  variants: ProductVariant[];
}