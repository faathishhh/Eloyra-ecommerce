
export interface AddressFormData {
  full_name: string;
  phone: string;
  address_line: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export interface Address extends AddressFormData {
  id: number | string;
}

export interface Product {
  id: number | string;
  name: string;
  price?: number | string | null;
}

export interface ProductVariant {
  id: number | string;
  product: number | string;
  colour?: string | null;
  size?: string | null;
}

export interface CartItem {
  id: number | string;
  cart: number | string;
  variant: number | string;
  product_slug: string;
  collection: string;
  product_name: string;
  variant_attributes: string;
  sku: string;
  image: string;
  unit_price: number | string;
  quantity: number | string;
  line_total: number | string;
  available_stock: number;
  is_in_stock: boolean;
  variantDetails: ProductVariant | null;
  productDetails: Product | null;
}

export type CartItemRecord = Omit<
  CartItem,
  "variantDetails" | "productDetails"
>;

export interface CartResponse {
  id: number | string;
  user: number | string;
  items: CartItemRecord[];
  item_count: number;
  total: number | string;
}

export interface Coupon {
  id: number | string;
  code: string;
  discount_percentage: number | string;
  is_active: boolean;
  expiry_date?: string | null;
}

export interface CheckoutData {
  addresses: Address[];
  coupons: Coupon[];
  cartItems: CartItem[];
}

export interface ApiCollection<T> {
  results?: T[];
}

export type ApiListResponse<T> = T[] | ApiCollection<T>;

export interface ApiErrorData {
  detail?: string;
  [key: string]: unknown;
}

export interface PlaceOrderInput {
  address: Address;
  couponCode: string;
}

export interface CreatedOrder {
  id: number | string;
  [key: string]: unknown;
}
