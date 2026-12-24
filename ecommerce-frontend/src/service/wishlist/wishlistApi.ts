import API from "../../api/axios";

import type {
  ApiListResponse,
  Wishlist,
  WishlistItem,
  WishlistMutationResult,
  WishlistToggleInput,
  WishlistProduct,
  WishlistProductImage,
  WishlistProductVariant,
  WishlistProductItem,
} from "./types";

const getList = <T,>(data: ApiListResponse<T>): T[] => {
  return Array.isArray(data) ? data : data.results ?? [];
};

// Find the logged-in user's wishlist.
const getUserWishlist = async (
  userId: string | number,
): Promise<Wishlist | null> => {
  const response =
    await API.get<ApiListResponse<Wishlist>>("wishlists/");

  const wishlists = getList(response.data);

  return (
    wishlists.find(
      (item) => String(item.user) === String(userId),
    ) ??
    (wishlists.length === 1 ? wishlists[0] : null)
  );
};

// Fetch product IDs in the user's wishlist.
export const getWishlistProductIds = async (
  userId: string | number,
): Promise<number[]> => {
  const [wishlist, itemsResponse] = await Promise.all([
    getUserWishlist(userId),
    API.get<ApiListResponse<WishlistItem>>("wishlist-items/"),
  ]);

  if (!wishlist) return [];

  const items = getList(itemsResponse.data);

  return [
    ...new Set(
      items
        .filter(
          (item) => Number(item.wishlist) === Number(wishlist.id),
        )
        .map((item) => Number(item.product)),
    ),
  ];
};

// Fetch complete wishlist page data.
export const getWishlistPageItems =
  async (): Promise<WishlistProductItem[]> => {
    const [
      wishlistResponse,
      itemsResponse,
      productsResponse,
      imagesResponse,
      variantsResponse,
    ] = await Promise.all([
      API.get<ApiListResponse<Wishlist>>("wishlists/"),
      API.get<ApiListResponse<WishlistItem>>("wishlist-items/"),
      API.get<ApiListResponse<WishlistProduct>>("products/"),
      API.get<ApiListResponse<WishlistProductImage>>("product-images/"),
      API.get<ApiListResponse<WishlistProductVariant>>(
        "product-variants/",
      ),
    ]);

    const wishlists = getList(wishlistResponse.data);
    const items = getList(itemsResponse.data);
    const products = getList(productsResponse.data);
    const images = getList(imagesResponse.data);
    const variants = getList(variantsResponse.data);

    const currentWishlist = wishlists[0];

    if (!currentWishlist) return [];

    const currentItems = items.filter(
      (item) =>
        Number(item.wishlist) === Number(currentWishlist.id),
    );

    const mappedItems: WishlistProductItem[] = [];

    for (const item of currentItems) {
      const product = products.find(
        (p) => Number(p.id) === Number(item.product),
      );

      if (!product) continue;

      const productVariants = variants.filter(
        (variant) =>
          Number(variant.product) === Number(product.id) &&
          variant.is_active,
      );

      const availableVariant =
        productVariants.find(
          (variant) => Number(variant.stock) > 0,
        ) || null;

      const productImage = images
        .filter(
          (img) => Number(img.product) === Number(product.id),
        )
        .sort(
          (a, b) =>
            Number(a.sort_order || 0) -
            Number(b.sort_order || 0),
        )[0];

      mappedItems.push({
        ...item,
        productData: product,
        variantData: availableVariant || productVariants[0] || null,
        availableVariant,
        image: productImage?.image_url || "",
      });
    }

    return mappedItems;
  };

// Remove a wishlist item.
export const removeWishlistItem = async (
  itemId: number | string,
): Promise<number | string> => {
  await API.delete(`wishlist-items/${itemId}/`);
  return itemId;
};

// Convert relative image paths into absolute URLs.
export const getWishlistImageUrl = (
  path?: string | null,
): string => {
  if (!path) return "";

  if (path.startsWith("http")) return path;

  return `${API.defaults.baseURL}${path.replace(/^\/+/, "")}`;
};

// Add or remove a product from the wishlist.
export const toggleWishlistProduct = async ({
  userId,
  productId,
}: WishlistToggleInput): Promise<WishlistMutationResult> => {
  const [existingWishlist, itemsResponse] = await Promise.all([
    getUserWishlist(userId),
    API.get<ApiListResponse<WishlistItem>>("wishlist-items/"),
  ]);

  let wishlist = existingWishlist;

  if (!wishlist) {
    const response = await API.post<Wishlist>("wishlists/", {});
    wishlist = response.data;
  }

  const items = getList(itemsResponse.data);

  const matchingItems = items.filter(
    (item) =>
      Number(item.wishlist) === Number(wishlist!.id) &&
      Number(item.product) === Number(productId),
  );

  if (matchingItems.length > 0) {
    await Promise.all(
      matchingItems.map((item) =>
        API.delete(`wishlist-items/${item.id}/`),
      ),
    );

    return {
      productId: Number(productId),
      added: false,
      message: "Removed from wishlist",
    };
  }

  await API.post("wishlist-items/", {
    wishlist: wishlist.id,
    product: productId,
  });

  return {
    productId: Number(productId),
    added: true,
    message: "Added to wishlist",
  };
};