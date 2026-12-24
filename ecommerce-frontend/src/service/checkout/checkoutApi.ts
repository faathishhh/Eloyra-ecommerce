
import API from "../../api/axios";

import type {
  Address,
  AddressFormData,
  ApiListResponse,
  CartItem,
  CartResponse,
  CheckoutData,
  Coupon,
  CreatedOrder,
  Product,
  ProductVariant,
  PlaceOrderInput,
} from "./types";

const getList = <T,>(data: ApiListResponse<T>): T[] => {
  return Array.isArray(data) ? data : data.results ?? [];
};

// Convert relative image paths into absolute URLs.
export const getCheckoutImageUrl = (
  path?: string | null,
): string => {
  if (!path) return "";

  if (path.startsWith("http")) return path;

  return `${API.defaults.baseURL}${path.replace(/^\/+/, "")}`;
};

// Fetch checkout data.
export const getCheckoutData = async (): Promise<CheckoutData> => {
  const [
    addressRes,
    cartRes,
    productsRes,
    variantsRes,
    couponsRes,
  ] = await Promise.all([
    API.get<ApiListResponse<Address>>("delivery-addresses/"),
    API.get<CartResponse>("cart/"),
    API.get<ApiListResponse<Product>>("products/"),
    API.get<ApiListResponse<ProductVariant>>("product-variants/"),

    API.get<ApiListResponse<Coupon>>("coupons/").catch((error: unknown) => {
      console.error("Coupons API Error:", error);
      return { data: [] as Coupon[] };
    }),
  ]);

  const addresses = getList(addressRes.data);
  const cart = cartRes.data;
  const products = getList(productsRes.data);
  const variants = getList(variantsRes.data);
  const coupons = getList(couponsRes.data);

  const cartItems: CartItem[] = (cart.items || [])
    .map((item): CartItem => {
      const variant =
        variants.find(
          (v) => Number(v.id) === Number(item.variant),
        ) || null;

      const product =
        products.find(
          (p) => Number(p.id) === Number(variant?.product),
        ) || null;

      return {
        ...item,
        variantDetails: variant,
        productDetails: product,
        image: item.image || "",
      };
    })
    .filter(
      (item): item is CartItem =>
        item.productDetails !== null,
    );

  return {
    addresses,
    coupons,
    cartItems,
  };
};

// Add a delivery address.
export const createDeliveryAddress = async (
  address: AddressFormData,
): Promise<Address> => {
  const response = await API.post<Address>(
    "delivery-addresses/",
    address,
  );

  return response.data;
};

// Place an order.
export const createOrder = async ({
  address,
  couponCode,
}: PlaceOrderInput): Promise<CreatedOrder> => {
  const response = await API.post<CreatedOrder>("orders/", {
    delivery_address_id: Number(address.id),
    coupon_code: couponCode,
  });

  const createdOrder = response.data;

  if (!createdOrder?.id) {
    throw new Error(
      "Order was created but its details were not returned.",
    );
  }

  return createdOrder;
};
