import { useState } from "react";
import PageBanner from "../../components/PageBanner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";
import type { AxiosError } from "axios";

import Navbar from "../../components/Navbar";
import CartDrawer from "../../components/CartDrawer";
import API from "../../api/axios";

interface ApiList<T> {
  results?: T[];
}

interface WishlistRecord {
  id: number | string;
  user: number | string;
}

interface WishlistItem {
  id: number | string;
  wishlist: number | string;
  product: number | string;
  variant: number | string;
}

interface Product {
  id: number | string;
  name: string;
  description?: string | null;
  price: number | string;
}

interface ProductImage {
  id: number | string;
  product: number | string;
  image?: string | null;
}

interface ProductVariant {
  id: number | string;
  product: number | string;
  size?: string | null;
  colour?: string | null;
}

interface InventoryRecord {
  id: number | string;
  variant: number | string;
  stock_quantity: number | string;
}

interface WishlistProductItem extends WishlistItem {
  variantData: ProductVariant | null;
  productData: Product;
  image: string;
  availableVariant: ProductVariant | null;
}

interface Cart {
  id: number | string;
  user: number | string;
}

interface AddToCartVariables {
  itemId: number | string;
  variantId: number | string;
  productName: string;
}

interface ApiErrorData {
  detail?: string;
  message?: string;
  [key: string]: unknown;
}

const getList = <T,>(
  response: { data: T[] | ApiList<T> },
): T[] => {
  return Array.isArray(response.data)
    ? response.data
    : response.data.results || [];
};

const getLoggedInUserId = (): number | null => {
  try {
    const token = localStorage.getItem("access");
    if (!token) return null;

    const payload = token.split(".")[1];
    if (!payload) return null;

    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");

    const decoded = JSON.parse(
      atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=")),
    );

    return Number(decoded.user_id);
  } catch {
    return null;
  }
};

const getImageUrl = (path?: string | null): string => {
  if (!path) return "";
  if (path.startsWith("http")) return path;

  return `${API.defaults.baseURL}${path.replace(/^\/+/, "")}`;
};

const getApiErrorMessage = (
  error: AxiosError<ApiErrorData>,
): string => {
  const data = error.response?.data;

  if (typeof data?.detail === "string") return data.detail;
  if (typeof data?.message === "string") return data.message;

  if (data && typeof data === "object") {
    const messages = Object.values(data)
      .flatMap((value) => (Array.isArray(value) ? value : [value]))
      .filter((value): value is string => typeof value === "string");

    if (messages.length) return messages.join(" ");
  }

  return error.message || "Something went wrong. Please try again.";
};

// ==========================================
// FETCH WISHLIST DATA
// ==========================================

const fetchWishlist = async (): Promise<WishlistProductItem[]> => {
  const [
    wishlistRes,
    itemsRes,
    productsRes,
    imagesRes,
    variantsRes,
    inventoryRes,
  ] = await Promise.all([
    API.get<WishlistRecord[] | ApiList<WishlistRecord>>("wishlists/"),
    API.get<WishlistItem[] | ApiList<WishlistItem>>("wishlist-items/"),
    API.get<Product[] | ApiList<Product>>("products/"),
    API.get<ProductImage[] | ApiList<ProductImage>>("product-images/"),
    API.get<ProductVariant[] | ApiList<ProductVariant>>("product-variants/"),
    API.get<InventoryRecord[] | ApiList<InventoryRecord>>("inventory/"),
  ]);

  const wishlists = getList(wishlistRes);
  const items = getList(itemsRes);
  const products = getList(productsRes);
  const images = getList(imagesRes);
  const variants = getList(variantsRes);
  const inventory = getList(inventoryRes);

  const userId = getLoggedInUserId();

  const currentWishlist =
    wishlists.find((wishlist) => Number(wishlist.user) === userId) ||
    (wishlists.length === 1 ? wishlists[0] : null);

  if (!currentWishlist) return [];

  const currentItems = items.filter(
    (item) => Number(item.wishlist) === Number(currentWishlist.id),
  );

  const mappedItems = currentItems
    .map((item) => {
      const productId = Number(item.product);

      const product = products.find((p) => Number(p.id) === productId);

      const variant = variants.find(
        (v) => Number(v.id) === Number(item.variant),
      );

      const resolvedProduct =
        product ||
        products.find((p) => Number(p.id) === Number(variant?.product));

      const image = images.find(
        (img) => Number(img.product) === Number(resolvedProduct?.id),
      );

      const productVariants = variants.filter(
        (v) => Number(v.product) === Number(resolvedProduct?.id),
      );

      const availableVariant = productVariants.find((v) => {
        const stockRecord = inventory.find(
          (stock) => Number(stock.variant) === Number(v.id),
        );

        return stockRecord && Number(stockRecord.stock_quantity) > 0;
      });

      return {
        ...item,
        variantData: variant || availableVariant || null,
        productData: resolvedProduct || null,
        image: image?.image || "",
        availableVariant: availableVariant || null,
      };
    })
    .filter(
      (
        item,
      ): item is WishlistProductItem => item.productData !== null,
    );

  return mappedItems;
};

// ==========================================
// WISHLIST COMPONENT
// ==========================================

function Wishlist() {
  const queryClient = useQueryClient();

  const [message, setMessage] = useState("");

  // ==========================================
  // WISHLIST QUERY
  // ==========================================

  const {
    data: wishlistItems = [],
    isPending: loading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery<WishlistProductItem[], AxiosError<ApiErrorData>>({
    queryKey: ["wishlist-page"],
    queryFn: fetchWishlist,
    staleTime: 1000 * 60 * 2,
  });

  // ==========================================
  // REMOVE WISHLIST MUTATION
  // ==========================================

  const removeMutation = useMutation<
    number | string,
    AxiosError<ApiErrorData>,
    number | string,
    { previousItems: WishlistProductItem[] | undefined }
  >({
    mutationFn: async (itemId) => {
      await API.delete(`wishlist-items/${itemId}/`);
      return itemId;
    },

    onMutate: async (itemId) => {
      await queryClient.cancelQueries({
        queryKey: ["wishlist-page"],
      });

      const previousItems =
        queryClient.getQueryData<WishlistProductItem[]>(["wishlist-page"]);

      queryClient.setQueryData<WishlistProductItem[]>(
        ["wishlist-page"],
        (previous = []) =>
          previous.filter((item) => Number(item.id) !== Number(itemId)),
      );

      return { previousItems };
    },

    onError: (err, _itemId, context) => {
      if (context?.previousItems) {
        queryClient.setQueryData(
          ["wishlist-page"],
          context.previousItems,
        );
      }

      console.error("Remove Wishlist Error:", err.response?.data || err);

      setMessage(
        err.response?.data?.detail || "Unable to remove this product.",
      );
    },

    onSuccess: () => {
      setMessage("Product removed from your wishlist.");
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["wishlist-page"],
      });

      queryClient.invalidateQueries({
        queryKey: ["products-wishlist"],
      });
    },
  });

  // ==========================================
  // ADD TO CART MUTATION
  // ==========================================

  const addToCartMutation = useMutation<
    unknown,
    Error | AxiosError<ApiErrorData>,
    AddToCartVariables
  >({
    mutationFn: async ({ variantId }) => {
      const cartResponse = await API.get<Cart[] | ApiList<Cart>>("carts/");
      const carts = getList(cartResponse);
      const userId = getLoggedInUserId();

      let cart =
        carts.find((currentCart) => Number(currentCart.user) === userId) ||
        (carts.length === 1 ? carts[0] : null);

      if (!cart) {
        if (carts.length > 0) {
          throw new Error(
            "Unable to identify your cart. Please log out and log in again.",
          );
        }

        const createResponse = await API.post<Cart>("carts/", {});
        cart = createResponse.data;
      }

      if (!cart?.id) {
        throw new Error("Your cart could not be identified.");
      }

      return API.post("cart-items/", {
        cart: cart.id,
        variant: variantId,
        quantity: 1,
      });
    },

    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({
        queryKey: ["cart-page"],
      });

      await queryClient.invalidateQueries({
        queryKey: ["checkout-data"],
      });

      window.dispatchEvent(
        new CustomEvent("cartUpdated", {
          detail: { open: true },
        }),
      );

      setMessage(`${variables.productName} added to your cart!`);
    },

    onError: (err) => {
      console.error("Add to Cart Error:", err);

      if ("isAxiosError" in err && err.isAxiosError) {
        setMessage(getApiErrorMessage(err));
      } else {
        setMessage(err.message || "Unable to add this product to your cart.");
      }
    },
  });

  // ==========================================
  // REMOVE HANDLER
  // ==========================================

  const removeItem = (itemId: number | string) => {
    if (removeMutation.isPending || addToCartMutation.isPending) {
      return;
    }

    setMessage("");
    removeMutation.mutate(itemId);
  };

  // ==========================================
  // ADD TO CART HANDLER
  // ==========================================

  const addToCart = (item: WishlistProductItem) => {
    if (!localStorage.getItem("access")) {
      setMessage("Please log in to add products to your cart.");
      return;
    }

    if (addToCartMutation.isPending || removeMutation.isPending) {
      return;
    }

    const variant = item.availableVariant;

    if (!variant) {
      setMessage("No in-stock variant is available for this product.");
      return;
    }

    setMessage("");

    addToCartMutation.mutate({
      itemId: item.id,
      variantId: variant.id,
      productName: item.productData.name,
    });
  };

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="min-h-screen bg-[#f8faf8]">
      <Navbar />
      <CartDrawer />
      <PageBanner />

      <section className="bg-[#10261f] px-6 py-14 md:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-3 text-[#b8e3d5]">
            <Heart size={19} />

            <span className="text-xs font-semibold uppercase tracking-[0.3em]">
              Your favourites
            </span>
          </div>

          <h1 className="mt-5 text-4xl font-medium tracking-tight text-white md:text-6xl">
            Your Wishlist
            <span className="text-[#b8e3d5]">.</span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-white/65 md:text-base">
            Keep the things you love close. Your favourite finds, all in one
            beautiful place.
          </p>

          <div className="mt-7 text-sm text-white/60">
            {wishlistItems.length} saved{" "}
            {wishlistItems.length === 1 ? "item" : "items"}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-12 md:px-12 lg:px-20 md:py-16">
        {message && (
          <div className="mb-6 rounded-xl border border-[#dfe5d6] bg-white px-5 py-4 text-sm text-[#1f5c46]">
            {message}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <LoaderCircle className="animate-spin text-[#1f5c46]" size={35} />
          </div>
        ) : isError ? (
          <div className="rounded-3xl bg-white px-6 py-20 text-center">
            <Heart size={40} className="mx-auto text-gray-300" />

            <h2 className="mt-5 text-xl font-semibold text-[#10261f]">
              Something went wrong
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              {error?.response?.data?.detail ||
                error?.message ||
                "Unable to load your wishlist. Please try again."}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#10261f] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={isFetching ? "animate-spin" : ""}
              />
              Try again
            </button>
          </div>
        ) : wishlistItems.length === 0 ? (
          <div className="rounded-3xl border border-[#dfe5d6] bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#f4efe4]">
              <Heart size={34} className="text-[#1f5c46]" />
            </div>

            <h2 className="mt-6 text-2xl font-semibold text-[#10261f]">
              Your wishlist is waiting
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
              You haven't saved any favourites yet. Explore our collection and
              save the products you love.
            </p>

            <Link
              to="/products"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#10261f] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1f5c46]"
            >
              Explore Products
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-8 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#1f5c46]">
                  Saved for later
                </p>

                <h2 className="mt-2 text-2xl font-semibold text-[#10261f]">
                  Your favourite finds
                </h2>
              </div>

              <Link
                to="/products"
                className="hidden items-center gap-2 text-sm font-semibold text-[#1f5c46] transition hover:gap-3 sm:flex"
              >
                Continue shopping
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {wishlistItems.map((item) => {
                const product = item.productData;

                const isAddingThisItem =
                  addToCartMutation.isPending &&
                  Number(addToCartMutation.variables?.itemId) ===
                    Number(item.id);

                const isRemovingThisItem =
                  removeMutation.isPending &&
                  Number(removeMutation.variables) === Number(item.id);

                return (
                  <div
                    key={item.id}
                    className="group overflow-hidden rounded-2xl border border-[#dfe5d6] bg-white transition hover:-translate-y-1 hover:shadow-xl"
                  >
                    <Link
                      to={`/products/${product.id}`}
                      className="relative flex h-64 items-center justify-center overflow-hidden bg-[#f4efe4]"
                    >
                      {item.image ? (
                        <img
                          src={getImageUrl(item.image)}
                          alt={product.name}
                          loading="lazy"
                          className="h-full w-full object-contain p-7 transition duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <ShoppingBag size={45} className="text-gray-300" />
                      )}

                      <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-red-500 shadow-sm">
                        <Heart size={17} fill="currentColor" />
                      </span>
                    </Link>

                    <div className="p-5">
                      <h3 className="truncate text-lg font-semibold text-[#10261f]">
                        {product.name}
                      </h3>

                      <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-6 text-gray-500">
                        {product.description ||
                          "Discover this ELYORA favourite."}
                      </p>

                      <p className="mt-4 text-xl font-bold text-[#10261f]">
                        ₹{Number(product.price || 0).toFixed(2)}
                      </p>

                      {item.variantData && (
                        <p className="mt-2 text-xs text-gray-400">
                          {[item.variantData.size, item.variantData.colour]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}

                      <div className="mt-5 flex gap-2">
                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          disabled={
                            addToCartMutation.isPending ||
                            removeMutation.isPending ||
                            !item.availableVariant
                          }
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#10261f] px-3 py-3 text-sm font-semibold text-white transition hover:bg-[#1f5c46] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isAddingThisItem ? (
                            <LoaderCircle size={16} className="animate-spin" />
                          ) : (
                            <ShoppingBag size={16} />
                          )}

                          {isAddingThisItem ? "Adding..." : "Add to Cart"}
                        </button>

                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          disabled={
                            removeMutation.isPending ||
                            addToCartMutation.isPending
                          }
                          aria-label="Remove from wishlist"
                          className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-100 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          {isRemovingThisItem ? (
                            <LoaderCircle size={17} className="animate-spin" />
                          ) : (
                            <Trash2 size={17} />
                          )}
                        </button>
                      </div>

                      {!item.availableVariant && (
                        <p className="mt-3 text-xs text-gray-400">
                          No in-stock variant available for cart.
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>

      <section className="bg-[#10261f] px-6 py-12 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#b8e3d5]">
          THE ELYORA EXPERIENCE
        </p>

        <h2 className="mt-3 font-serif text-2xl italic text-white md:text-3xl">
          Keep what you love, close.
        </h2>
      </section>
    </div>
  );
}

export default Wishlist;