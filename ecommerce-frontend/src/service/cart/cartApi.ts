import API from "../../api/axios";

import type {
  ApiListResponse,
  CartResponse,
  CartItem,
  CartProduct,
  CartVariant,
  CartProductImage,
  CartDisplayItem,
  AddToCartInput,
  UpdateQuantityInput,
} from "./types";

const getList = <T,>(data: ApiListResponse<T>): T[] => {
  return Array.isArray(data) ? data : data.results ?? [];
};

const getImageUrl = (path?: string | null): string => {
  if (!path) return "";

  if (path.startsWith("http")) return path;

  return `${API.defaults.baseURL}${path.replace(/^\/+/, "")}`;
};

// Fetch cart items with their product, variant and image details.
export const getCartItems = async (): Promise<CartDisplayItem[]> => {
  const [cartRes, productsRes, variantsRes, imagesRes] =
    await Promise.all([
      API.get<CartResponse>("cart/"),
      API.get<ApiListResponse<CartProduct>>("products/"),
      API.get<ApiListResponse<CartVariant>>("product-variants/"),
      API.get<ApiListResponse<CartProductImage>>("product-images/"),
    ]);

  const allItems: CartItem[] = cartRes.data.items || [];

  const products = getList(productsRes.data);
  const variants = getList(variantsRes.data);
  const images = getList(imagesRes.data);

  return allItems
    .map((item): CartDisplayItem => {
      const variant =
        variants.find(
          (v) => Number(v.id) === Number(item.variant),
        ) || null;

      const product =
        products.find(
          (p) => Number(p.id) === Number(variant?.product),
        ) || null;

      const productImage = images.find(
        (image) =>
          Number(image.product) === Number(product?.id),
      );

      return {
        ...item,
        variantDetails: variant,
        productDetails: product,
        image: getImageUrl(productImage?.image_url || ""),
      };
    })
    .filter(
      (item): item is CartDisplayItem =>
        item.productDetails !== null,
    );
};

// Add a product variant to the cart.
// Add a product variant to the cart.
export const addToCart = async ({
  variantId,
  quantity = 1,
}: AddToCartInput) => {
  const response = await API.post("cart/items/", {
    variant_id: variantId,
    quantity,
  });

  return response.data;
};

// Update the quantity of a cart item.
export const updateCartItemQuantity = async ({
  itemId,
  quantity,
}: UpdateQuantityInput) => {
  const response = await API.patch(
    `cart/items/${itemId}/`,
    { quantity },
  );

  return response.data;
};

// Remove an item from the cart.
export const removeCartItem = async (itemId: number) => {
  await API.delete(`cart/items/${itemId}/`);

  return itemId;
};